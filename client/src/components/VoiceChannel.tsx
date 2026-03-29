import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useWebRTC } from '../store/useWebRTC';
import { useServerStore } from '../store/useServerStore';
import { useAuthStore } from '../store/useAuthStore';
import { useCallStore } from '../store/useCallStore';
import { Socket } from 'socket.io-client';
import { MicOff, VideoOff, PhoneOff, MonitorUp, Maximize2 } from 'lucide-react';
import GoLiveModal from './GoLiveModal';

interface VoiceChannelProps {
  channelId: string;
  channelType?: string;
  socket: Socket | null;
  initialVideo?: boolean;
  onLeave?: () => void;
  onExpand?: (expand: boolean) => void;
}

export default function VoiceChannel({ channelId, channelType, socket, initialVideo = true, onLeave, onExpand }: VoiceChannelProps) {
  const { localStream, peers, setLocalStream, addPeer, removePeer, setPeerStream, clearPeers, updatePeerStatus } = useWebRTC();
  const { dms } = useServerStore();
  const { user } = useAuthStore();
  const { status: callStatus, targetDMId } = useCallStore();
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const pcs = useRef<Record<string, RTCPeerConnection>>({});

  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(!initialVideo);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [magnifiedId, setMagnifiedId] = useState<string | null>(null);
  const [speakingPeers, setSpeakingPeers] = useState<Record<string, boolean>>({});
  const [showGoLive, setShowGoLive] = useState(false);
  const [, setStreamQuality] = useState({ quality: '720p', fps: 30 });

  // 1. Signaling & Media Initialization
  useEffect(() => {
    if (!socket || !user) return;

    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: initialVideo, 
            audio: true 
        });
        setLocalStream(stream);
        activeStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        
        socket.emit('join-voice-channel', channelId);
      } catch (err) {
        console.error('Media init error:', err);
      }
    };

    initMedia();

    socket.on('peer-status-update', ({ fromSocketId, status }: any) => {
      updatePeerStatus(fromSocketId, status);
    });

    socket.on('voice-users', async (users: any[]) => {
      // Create PeerConnections for users already in the room, acting as the caller
      users.forEach(u => {
         const pc = createPeerConnection(u.socketId, true, u);
         pcs.current[u.socketId] = pc;
      });
    });

    socket.on('voice-offer', async ({ callerId, offer, callerInfo }: any) => {
      const pc = createPeerConnection(callerId, false, callerInfo);
      pcs.current[callerId] = pc;
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('voice-answer', { targetSocketId: callerId, answer });
    });

    socket.on('voice-answer', async ({ answererId, answer }: any) => {
      const pc = pcs.current[answererId];
      if (pc) await pc.setRemoteDescription(new RTCSessionDescription(answer));
    });

    socket.on('voice-ice-candidate', async ({ senderId, candidate }: any) => {
      const pc = pcs.current[senderId];
      if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
    });

    socket.on('user-left-voice', (leftSocketId: string) => {
      removePeer(leftSocketId);
      if (magnifiedId === leftSocketId) setMagnifiedId(null);
      if (pcs.current[leftSocketId]) {
        pcs.current[leftSocketId].close();
        delete pcs.current[leftSocketId];
      }
    });

    return () => {
      socket.off('peer-status-update');
      socket.off('voice-users');
      socket.off('voice-offer');
      socket.off('voice-answer');
      socket.off('voice-ice-candidate');
      socket.off('user-left-voice');
      socket.emit('leave-voice-channel', channelId);
      clearPeers();
      if (activeStreamRef.current) activeStreamRef.current.getTracks().forEach((t: any) => t.stop());
    };
  }, [socket, channelId, user]);

  // Speech Detection Logic
  const startAudioAnalysis = useCallback((stream: MediaStream, onLevel: (speaking: boolean) => void) => {
    if (stream.getAudioTracks().length === 0) return () => {};
    
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);
    analyser.fftSize = 512;
    
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    let animationId: number;
    let speakingCount = 0;

    const checkVolume = () => {
      analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
      const average = sum / bufferLength;
      
      const isSpeaking = average > 15; // Lower threshold to be more sensitive
      if (isSpeaking) {
        speakingCount = 10; // Stay "speaking" for a few frames
      } else if (speakingCount > 0) {
        speakingCount--;
      }
      
      onLevel(speakingCount > 0);
      animationId = requestAnimationFrame(checkVolume);
    };
    checkVolume();
    
    return () => {
      cancelAnimationFrame(animationId);
      audioContext.close();
    };
  }, []);

  // Monitor Local Speech
  useEffect(() => {
    if (!localStream) return;
    return startAudioAnalysis(localStream, (speaking) => {
      setSpeakingPeers(prev => prev.local === speaking ? prev : { ...prev, local: speaking });
    });
  }, [localStream, startAudioAnalysis]);

  // Monitor Global Speech (Peers)
  useEffect(() => {
    const cleaners: Record<string, () => void> = {};
    
    Object.entries(peers).forEach(([id, peer]) => {
      if (peer.stream) {
        cleaners[id] = startAudioAnalysis(peer.stream, (speaking) => {
          setSpeakingPeers(prev => prev[id] === speaking ? prev : { ...prev, [id]: speaking });
        });
      }
    });

    return () => Object.values(cleaners).forEach(c => c());
  }, [peers, startAudioAnalysis]);

  useEffect(() => {
    if (socket && (callStatus === 'connected' || targetDMId)) {
      socket.emit('peer-status-update', {
        status: { isMuted, isVideoOff, isScreenSharing }
      });
    }
  }, [isMuted, isVideoOff, isScreenSharing, socket, callStatus, targetDMId]);

  const createPeerConnection = (targetSocketId: string, isOffer: boolean, userInfo: any) => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    if (activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach(track => pc.addTrack(track, activeStreamRef.current!));
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket?.emit('voice-ice-candidate', { targetSocketId, candidate: event.candidate });
      }
    };

    pc.ontrack = (event) => {
      setPeerStream(targetSocketId, event.streams[0]);
    };

    if (isOffer) {
      pc.onnegotiationneeded = async () => {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket?.emit('voice-offer', { targetSocketId, offer, userInfo: { userId: user?.id, username: user?.username, imageUrl: user?.imageUrl } });
      };
    }

    addPeer(targetSocketId, pc, userInfo);
    return pc;
  };

  const stopScreenShare = useCallback(async () => {
    if (isScreenSharing && activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach((t: any) => t.stop());
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: !isVideoOff, audio: true });
      setLocalStream(stream);
      activeStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      
      Object.values(pcs.current).forEach((pc: RTCPeerConnection) => {
        const vTrack = stream.getVideoTracks()[0];
        const aTrack = stream.getAudioTracks()[0];
        const vSender = pc.getSenders().find(s => s.track?.kind === 'video');
        const aSender = pc.getSenders().find(s => s.track?.kind === 'audio');
        if (vSender && vTrack) vSender.replaceTrack(vTrack);
        if (aSender && aTrack) aSender.replaceTrack(aTrack);
      });
      setIsScreenSharing(false);
      if (magnifiedId?.includes('-share')) setMagnifiedId(null);
    } catch (e) { console.error(e); }
  }, [isVideoOff, isScreenSharing, setLocalStream, magnifiedId]);

  const shareScreen = async () => {
    if (isScreenSharing) {
      await stopScreenShare();
      return;
    }
    setShowGoLive(true);
  };

  const handleStartShare = async (quality: string, fps: number) => {
    setShowGoLive(false);
    setStreamQuality({ quality, fps });
    
    try {
      const constraints: any = {
        video: {
           frameRate: { ideal: fps, max: fps },
        },
        audio: true
      };
      
      if (quality === '1080p') {
        constraints.video.width = { ideal: 1920 };
        constraints.video.height = { ideal: 1080 };
      } else if (quality === '480p') {
        constraints.video.width = { ideal: 852 };
        constraints.video.height = { ideal: 480 };
      } else if (quality === '720p') {
        constraints.video.width = { ideal: 1280 };
        constraints.video.height = { ideal: 720 };
      }
      
      const screenStream = await (navigator.mediaDevices as any).getDisplayMedia(constraints);
      const vTrack = screenStream.getVideoTracks()[0];
      activeStreamRef.current = screenStream;
      setIsScreenSharing(true);
      
      Object.values(pcs.current).forEach((pc: RTCPeerConnection) => {
        const vSender = pc.getSenders().find(s => s.track?.kind === 'video');
        if (vSender && vTrack) vSender.replaceTrack(vTrack);
      });

      vTrack.onended = () => {
        stopScreenShare();
      };
    } catch (e) {
      console.error('Screen sharing error:', e);
    }
  };

  const getAvatarUrl = (url: string | undefined | null, name: string | undefined) => {
    if (!url) return `https://ui-avatars.com/api/?name=${name || 'User'}&background=random`;
    if (url.startsWith('http')) return url;
    return `http://localhost:3001${url}`;
  };

  // Separated Logic for Users and Shares
  const userTiles = useMemo(() => {
    const list: any[] = [];
    list.push({ 
      id: 'local', type: 'user', stream: localStream, 
      username: user?.username, imageUrl: user?.imageUrl, 
      isVideoOff, isMuted, isLocal: true,
      isSpeaking: speakingPeers['local']
    });
    Object.values(peers).forEach((p: any) => {
      list.push({ ...p, id: p.socketId, type: 'user', isLocal: false, isSpeaking: speakingPeers[p.socketId] });
    });
    if (targetDMId && !Object.values(peers).some((p: any) => p.userId === targetDMId)) {
      const targetDM = dms.find(d => d.id === targetDMId || d.user.id === targetDMId);
      const targetFriendUrl = targetDM?.user?.imageUrl || null;
      const targetFriendName = targetDM?.user?.username || "Arama...";
      
      list.push({ 
         id: 'target-placeholder', type: 'user', 
         username: targetFriendName, 
         imageUrl: targetFriendUrl, 
         isVideoOff: true, isMuted: true, isPlaceholder: true 
      });
    }
    return list;
  }, [peers, localStream, user, isVideoOff, isMuted, targetDMId, dms]);

  const shareTiles = useMemo(() => {
    const list: any[] = [];
    if (isScreenSharing) {
      list.push({ id: 'local-share', type: 'share', stream: activeStreamRef.current, username: user?.username, label: 'EKRANIN', isLocal: true });
    }
    Object.values(peers).filter((p: any) => p.isScreenSharing).forEach((p: any) => {
      list.push({ id: `${p.socketId}-share`, type: 'share', stream: p.stream, username: p.username, label: `${p.username} YAYINDA`, isLocal: false });
    });
    return list;
  }, [peers, isScreenSharing, user]);

  const magnifiedItem = [...userTiles, ...shareTiles].find(t => t.id === magnifiedId);

  return (
    <div className="flex-1 bg-[#0e0f11] p-4 flex flex-col h-full overflow-hidden w-full gap-2 relative">
      {/* Background Ambient Orbs (Fixed) */}
      <div className="absolute top-[5%] left-[10%] w-[50vh] h-[50vh] bg-[#5865F2] rounded-full blur-[150px] opacity-[0.15] animate-pulse pointer-events-none z-0" />
      <div className="absolute bottom-[5%] right-[10%] w-[40vh] h-[40vh] bg-[#23A559] rounded-full blur-[140px] opacity-[0.1] animate-pulse delay-500 pointer-events-none z-0" />
      
      <div className="flex-1 relative flex flex-col overflow-hidden max-w-6xl mx-auto w-full gap-3">
        {magnifiedId && magnifiedItem ? (
            /* Focus Layout (Existing logic, tweaked for share-only clicks) */
            <div className="h-full flex flex-col gap-3 min-h-0">
                <div className="flex-1 relative bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                    <ParticipantCard {...magnifiedItem} isLarge getAvatarUrl={getAvatarUrl} />
                    <button onClick={() => setMagnifiedId(null)} title="Küçült" className="absolute top-4 left-4 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-md transition-all z-50">
                        <Maximize2 size={20} className="rotate-180" />
                    </button>
                </div>
                
                {/* Thumbnails (Only shares clickable) */}
                <div className="h-24 flex gap-2 overflow-x-auto no-scrollbar justify-center shrink-0">
                    {[...userTiles, ...shareTiles].filter(t => t.id !== magnifiedId).map((item: any) => {
                        const isShare = item.type === 'share';
                        return (
                            <div key={item.id} onClick={() => isShare && setMagnifiedId(item.id)} className={`relative group h-full aspect-video bg-[#1E1F22] rounded-xl overflow-hidden border border-white/5 ${isShare ? 'cursor-pointer hover:ring-2 hover:ring-[#5865F2]' : 'cursor-default'} transition-all`}>
                                 {item.stream && (item.type === 'share' || !item.isVideoOff) ? (
                                    <video autoPlay muted playsInline ref={node => { if (node) node.srcObject = item.stream; }} className="w-full h-full object-cover" />
                                 ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-[#1E1F22]"><img src={getAvatarUrl(item.imageUrl, item.username)} alt={item.username} className="w-10 h-10 rounded-full" /></div>
                                 )}
                                 <div className="absolute bottom-1 left-1 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-bold text-white">{item.type === 'share' ? item.label : item.username}</div>
                            </div>
                        );
                    })}
                </div>
            </div>
        ) : (
            /* 🏰 2-Tier Standard Layout (Requested) */
            <div className={`flex-1 flex flex-col gap-3 min-h-0 justify-center z-10 ${channelType === 'VOICE' ? 'items-center p-8' : ''}`}>
               {channelType === 'VOICE' ? (
                  <div className="flex flex-wrap items-start justify-center gap-16 bg-[#1E1F22]/40 backdrop-blur-2xl px-12 md:px-24 py-16 rounded-[40px] border border-white/5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] max-w-5xl mx-auto w-full">
                     {userTiles.map(tile => {
                         const userShare = shareTiles.find(s => s.isLocal === tile.isLocal && (!tile.isLocal ? s.id.startsWith(tile.id.split('-')[0]) : true));
                         return (
                            <div key={tile.id} className="flex flex-col items-center gap-6">
                               {/* Profile Avatar */}
                               <div className={`relative w-24 h-24 sm:w-32 sm:h-32 rounded-full ring-4 shadow-2xl transition hover:scale-105 group border-0 bg-transparent flex items-center justify-center ${tile.isSpeaking ? 'ring-[#23A559]' : 'ring-black/20'}`}>
                                  <div className={`absolute inset-0 bg-[#5865F2] rounded-full blur-xl opacity-10 scale-150 ${tile.isSpeaking ? 'opacity-30' : ''}`} />
                                  <img src={getAvatarUrl(tile.imageUrl, tile.username)} alt={tile.username} className={`w-full h-full rounded-full object-cover relative z-10 transition-all border-4 border-[#1E1F22]`} />
                                  
                                  {/* Tooltip containing true username (visible permanently or on hover if preferred, we keep it visible like standard discord UI) */}
                                  <div className="absolute -bottom-3 text-center w-full mt-2 left-0 whitespace-nowrap bg-black/60 px-3 py-1 rounded-xl shadow-lg border border-white/5 opacity-0 group-hover:opacity-100 group-hover:-translate-y-2 transition-all">
                                      <span className="text-white text-xs font-bold leading-none">{tile.username} {tile.isLocal && '(Sen)'}</span>
                                  </div>
                                  
                                  {tile.isMuted && <div className="absolute top-0 right-0 p-1.5 rounded-full bg-[#DA373C] z-30 shadow-xl border-2 border-[#1E1F22]"><MicOff size={14} className="text-white" /></div>}
                               </div>

                               {/* Square Video Share directly beneath */}
                               {userShare && (
                                  <div 
                                      title="Büyütüp izlemek için tıkla"
                                      onClick={() => { setMagnifiedId(userShare.id); onExpand?.(true); }}
                                      className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-3xl overflow-hidden flex items-center justify-center shadow-2xl border-4 border-white/5 group bg-[#111214] cursor-pointer hover:border-[#5865F2] transition-all hover:shadow-[#5865F2]/20"
                                  >
                                      <ParticipantCard {...userShare} getAvatarUrl={getAvatarUrl} isLarge />
                                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-30">
                                         <Maximize2 className="text-white drop-shadow-xl scale-75 group-hover:scale-110 transition-transform" size={40} />
                                      </div>
                                  </div>
                               )}
                            </div>
                         );
                     })}
                  </div>
               ) : (
                  <>
                     <div className={`grid gap-3 ${shareTiles.length === 0 ? 'flex-1 py-4 min-h-[200px]' : 'shrink-0 h-[110px] sm:h-[130px]'} ${userTiles.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                         {userTiles.map(tile => (
                             <div key={tile.id} className={`relative h-full rounded-2xl overflow-hidden shadow-xl border border-white/5 bg-[#1E1F22] flex items-center justify-center ${tile.isSpeaking ? 'ring-2 ring-[#23A559]' : 'ring-black/20'}`}>
                                 <ParticipantCard {...tile} getAvatarUrl={getAvatarUrl} isLarge={shareTiles.length === 0} />
                             </div>
                         ))}
                     </div>
                     {shareTiles.length > 0 && (
                         <div className="shrink-0 h-[110px] sm:h-[130px] flex gap-3 overflow-x-auto no-scrollbar justify-center pb-2">
                              {shareTiles.map(tile => (
                                 <div key={tile.id} onClick={() => { setMagnifiedId(tile.id); onExpand?.(true); }} className="relative h-full aspect-video rounded-2xl overflow-hidden shadow-2xl border border-white/10 group cursor-pointer hover:ring-2 hover:ring-[#5865F2] transition-all bg-[#1E1F22]">
                                     <ParticipantCard {...tile} getAvatarUrl={getAvatarUrl} />
                                     <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors z-20" />
                                 </div>
                              ))}
                         </div>
                     )}
                  </>
               )}
            </div>
        )}

        {showGoLive && (
            <GoLiveModal 
                onClose={() => setShowGoLive(false)} 
                onStart={(quality, fps) => handleStartShare(quality, fps)} 
            />
        )}
      </div>

      {/* Control Bar (Fixed Position) */}
      <ControlBar 
         isMuted={isMuted} isVideoOff={isVideoOff} 
         isScreenSharing={isScreenSharing} 
         onToggleMute={() => setIsMuted(!isMuted)} 
         onToggleVideo={() => setIsVideoOff(!isVideoOff)} 
         onToggleScreenShare={shareScreen}
         onDisconnect={() => onLeave?.()}
      />
    </div>
  );
}

function ParticipantCard({ username, imageUrl, isVideoOff, isMuted, stream, isLarge, isLocal, getAvatarUrl, isPlaceholder, type, label, isSpeaking }: any) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream]);

  const showVideo = stream && (type === 'share' || !isVideoOff);

  return (
    <div className={`relative w-full h-full min-h-[110px] bg-[#1E1F22] flex items-center justify-center transition-all animate-in fade-in zoom-in duration-500`}>
        {showVideo ? (
            <video 
                ref={videoRef} 
                autoPlay 
                muted={isLocal || type === 'share'} 
                playsInline 
                className={`w-full h-full ${isLarge || type === 'share' ? 'object-contain' : 'object-cover'} bg-black`} 
            />
        ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[#1E1F22]">
                <div className="relative group flex flex-col items-center gap-2">
                    <div className={`absolute inset-0 bg-[#5865F2] rounded-full blur-2xl opacity-10 scale-150 ${isPlaceholder || isSpeaking ? 'opacity-20 animate-pulse' : ''}`} />
                    <img 
                      src={getAvatarUrl(imageUrl, username)} 
                      alt={username} 
                      className={`${isLarge ? 'w-24 h-24 sm:w-32 sm:h-32' : 'w-12 h-12 sm:w-16 sm:h-16'} rounded-full object-cover relative z-10 border-2 shadow-xl transition-all group-hover:scale-105 ${isSpeaking ? 'border-[#23A559] ring-4 ring-[#23A559]/30 scale-110' : 'border-black/20'}`} 
                    />
                    {isPlaceholder && (
                         <span className="text-[#DBDEE1]/50 text-[10px] font-black uppercase tracking-widest relative z-10 animate-pulse">Bağlanıyor...</span>
                    )}
                </div>
            </div>
        )}
        <div className="absolute bottom-2 left-2 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-xl z-20 border border-white/10 shadow-lg">
            {isMuted && type !== 'share' && <MicOff size={14} className="text-[#DA373C]" />}
            <span className="text-white text-[10px] font-bold">{type === 'share' ? label : username} {isLocal && type !== 'share' && '(Sen)'}</span>
        </div>
    </div>
  );
}

function ControlBar({ isMuted, isVideoOff, isScreenSharing, onToggleMute, onToggleVideo, onToggleScreenShare, onDisconnect }: any) {
  return (
    <div className="h-24 shrink-0 flex items-center justify-center gap-4 z-50 mb-2">
       <div className="bg-[#111214]/60 backdrop-blur-3xl px-8 py-4 rounded-full flex items-center gap-4 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <button onClick={onToggleMute} title="Sesi Aç/Kapat" className={`p-4 rounded-[20px] transition-all transform hover:scale-110 active:scale-95 ${isMuted ? 'bg-[#DA373C] text-white shadow-[0_10px_20px_rgba(218,55,60,0.3)]' : 'text-[#DBDEE1] hover:bg-white/10'}`}>
            <MicOff size={28}/>
          </button>
          <button onClick={onToggleVideo} title="Videoyu Aç/Kapat" className={`p-4 rounded-[20px] transition-all transform hover:scale-110 active:scale-95 ${isVideoOff ? 'bg-[#DA373C] text-white shadow-[0_10px_20px_rgba(218,55,60,0.3)]' : 'text-[#DBDEE1] hover:bg-white/10'}`}>
            <VideoOff size={28}/>
          </button>
          <button onClick={onToggleScreenShare} title="Ekran Paylaş" className={`p-4 rounded-[20px] transition-all transform hover:scale-110 active:scale-95 ${isScreenSharing ? 'bg-[#23A559] text-white shadow-[0_10px_20px_rgba(35,165,89,0.3)]' : 'text-[#DBDEE1] hover:bg-white/10'}`}>
            <MonitorUp size={28}/>
          </button>
          <div className="w-px h-12 bg-white/10 mx-2" />
          
          <div className="relative flex items-center justify-center group">
              <div className="absolute w-[180%] h-[180%] bg-[#DA373C] rounded-full animate-[ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite] opacity-30 pointer-events-none"></div>
              <div className="absolute w-[140%] h-[140%] bg-[#DA373C] rounded-full animate-[ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite] opacity-50 pointer-events-none" style={{ animationDelay: '0.5s' }}></div>
              <button onClick={onDisconnect} title="Ayrıl" className="relative z-10 p-4 bg-[#DA373C] hover:bg-[#a1282c] text-white rounded-[1.2rem] transition-all shadow-[0_15px_40px_rgba(218,55,60,0.6)] transform hover:scale-110 hover:shadow-[0_20px_50px_rgba(218,55,60,0.8)] duration-300">
                <PhoneOff size={28}/>
              </button>
          </div>
       </div>
    </div>
  );
}
