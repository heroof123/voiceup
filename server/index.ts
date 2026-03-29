import 'dotenv/config';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { prisma } from './db';
import authRouter from './routes/auth';
import userRouter from './routes/users';
import serversRouter from './routes/servers';
import channelsRouter from './routes/channels';
import messagesRouter from './routes/messages';
import dmsRouter from './routes/dms';
import friendsRouter from './routes/friends';
import uploadRouter from './routes/upload';
import utilsRouter from './routes/utils';
import premiumRouter from './routes/premium';
import themesRouter from './routes/themes';
import categoriesRouter from './routes/categories';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Initialize Prisma
// Prisma is initialized in db.ts

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/servers', serversRouter);
app.use('/api/channels', channelsRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/dms', dmsRouter);
app.use('/api/friends', friendsRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/utils', utilsRouter);
app.use('/api/premium', premiumRouter);
app.use('/api/themes', themesRouter);
app.use('/api/categories', categoriesRouter);

app.get('/', (req, res) => {
  res.send('Tauri Discord Clone Server is running');
});

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';
const onlineUsers = new Map<string, string>();

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication error'));
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    (socket as any).user = payload;
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  const userId = (socket as any).user?.userId;
  console.log('A user connected:', socket.id, 'UserId:', userId);

  socket.on('change-status', async (status: any) => {
    try {
      if (!userId) return;
      await prisma.user.update({
        where: { id: userId },
        data: { status }
      });
      io.emit('user-status', { userId, status });
    } catch(e) { console.error('Change status failed:', e); }
  });

  if (userId) {
    onlineUsers.set(userId, socket.id);
    io.emit('user-status', { userId, status: 'online' });
  }

  socket.on('join-channel', (channelId: string) => {
    socket.join(`channel:${channelId}`);
    console.log(`User ${userId} joined channel ${channelId}`);
  });

  socket.on('send-message', async (data: { channelId: string, content: string, serverId: string, fileUrl?: string }) => {
    try {
      const member = await prisma.member.findFirst({
        where: { profileId: userId, serverId: data.serverId }
      });
      if (!member) return;

      const message = await prisma.message.create({
        data: {
          content: data.content,
          channelId: data.channelId,
          memberId: member.id,
          fileUrl: data.fileUrl || null,
        },
        include: {
          member: { include: { profile: true } }
        }
      });
      io.to(`channel:${data.channelId}`).emit('new-message', message);
    } catch (e) {
      console.error('Message creation failed:', e);
    }
  });

  socket.on('send-dm', async (data: { receiverId: string, content: string, fileUrl?: string }) => {
    try {
      const dm = await prisma.directMessage.create({
        data: { content: data.content, senderId: userId, receiverId: data.receiverId, fileUrl: data.fileUrl || null },
        include: { sender: true, receiver: true, reactions: true }
      });
      const receiverSocketId = onlineUsers.get(data.receiverId);
      if (receiverSocketId) io.to(receiverSocketId).emit('new-dm', dm);
      socket.emit('new-dm', dm);
    } catch(e) {
      console.error('DM creation failed:', e);
    }
  });

  // Edit channel message
  socket.on('edit-message', async (data: { messageId: string, content: string, channelId: string }) => {
    try {
      const message = await prisma.message.findUnique({ where: { id: data.messageId }, include: { member: true } });
      if (!message || message.member.profileId !== userId) return;
      await prisma.messageRevision.create({
        data: { content: message.content, messageId: data.messageId }
      });
      const updated = await prisma.message.update({
        where: { id: data.messageId },
        data: { content: data.content, edited: true },
        include: { member: { include: { profile: true } }, reactions: { include: { user: true } }, revisions: true }
      });
      io.to(`channel:${data.channelId}`).emit('message-edited', updated);
    } catch(e) { console.error('Edit message failed:', e); }
  });

  // Delete channel message
  socket.on('delete-message', async (data: { messageId: string, channelId: string }) => {
    try {
      const message = await prisma.message.findUnique({
        where: { id: data.messageId },
        include: { member: true, channel: { include: { server: true } } }
      });
      if (!message) return;
      const isOwner = message.member.profileId === userId;
      const serverMember = await prisma.member.findFirst({ where: { serverId: message.channel.serverId, profileId: userId } });
      const isAdmin = serverMember?.role === 'ADMIN' || serverMember?.role === 'MODERATOR';
      if (!isOwner && !isAdmin) return;
      await prisma.message.delete({ where: { id: data.messageId } });
      io.to(`channel:${data.channelId}`).emit('message-deleted', { messageId: data.messageId });
    } catch(e) { console.error('Delete message failed:', e); }
  });

  // Toggle reaction on channel message
  socket.on('toggle-reaction', async (data: { messageId: string, emoji: string, channelId: string }) => {
    try {
      const existing = await prisma.messageReaction.findUnique({
        where: { userId_messageId_emoji: { userId, messageId: data.messageId, emoji: data.emoji } }
      });
      if (existing) {
        await prisma.messageReaction.delete({ where: { id: existing.id } });
      } else {
        await prisma.messageReaction.create({ data: { userId, messageId: data.messageId, emoji: data.emoji } });
      }
      const reactions = await prisma.messageReaction.findMany({ 
        where: { messageId: data.messageId },
        include: { user: { select: { id: true, username: true, imageUrl: true } } }
      });
      io.to(`channel:${data.channelId}`).emit('reaction-updated', { messageId: data.messageId, reactions });
    } catch(e) { console.error('Toggle reaction failed:', e); }
  });

  // Edit DM
  socket.on('edit-dm', async (data: { messageId: string, content: string, otherUserId: string }) => {
    try {
      const message = await prisma.directMessage.findUnique({ where: { id: data.messageId } });
      if (!message || message.senderId !== userId) return;
      await prisma.dMRevision.create({
        data: { content: message.content, messageId: data.messageId }
      });
      const updated = await prisma.directMessage.update({
        where: { id: data.messageId },
        data: { content: data.content, edited: true },
        include: { sender: { select: { id: true, username: true, imageUrl: true } }, reactions: { include: { user: true } }, revisions: true }
      });
      socket.emit('dm-edited', updated);
      const receiverSocketId = onlineUsers.get(data.otherUserId);
      if (receiverSocketId) io.to(receiverSocketId).emit('dm-edited', updated);
    } catch(e) { console.error('Edit DM failed:', e); }
  });

  // Delete DM
  socket.on('delete-dm', async (data: { messageId: string, otherUserId: string }) => {
    try {
      const message = await prisma.directMessage.findUnique({ where: { id: data.messageId } });
      if (!message || message.senderId !== userId) return;
      await prisma.directMessage.delete({ where: { id: data.messageId } });
      socket.emit('dm-deleted', { messageId: data.messageId });
      const receiverSocketId = onlineUsers.get(data.otherUserId);
      if (receiverSocketId) io.to(receiverSocketId).emit('dm-deleted', { messageId: data.messageId });
    } catch(e) { console.error('Delete DM failed:', e); }
  });

  // Toggle reaction on DM
  socket.on('toggle-dm-reaction', async (data: { messageId: string, emoji: string, otherUserId: string }) => {
    try {
      const existing = await prisma.dMReaction.findUnique({
        where: { userId_messageId_emoji: { userId, messageId: data.messageId, emoji: data.emoji } }
      });
      if (existing) {
        await prisma.dMReaction.delete({ where: { id: existing.id } });
      } else {
        await prisma.dMReaction.create({ data: { userId, messageId: data.messageId, emoji: data.emoji } });
      }
      const reactions = await prisma.dMReaction.findMany({ 
        where: { messageId: data.messageId },
        include: { user: { select: { id: true, username: true, imageUrl: true } } }
      });
      socket.emit('dm-reaction-updated', { messageId: data.messageId, reactions });
      const receiverSocketId = onlineUsers.get(data.otherUserId);
      if (receiverSocketId) io.to(receiverSocketId).emit('dm-reaction-updated', { messageId: data.messageId, reactions });
    } catch(e) { console.error('Toggle DM reaction failed:', e); }
  });

  socket.on('user-typing', (data: { targetUserId?: string, channelId?: string, isTyping: boolean }) => {
    if (data.targetUserId) {
      const targetSocketId = onlineUsers.get(data.targetUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit('user-typing', { userId, isTyping: data.isTyping });
      }
    } else if (data.channelId) {
      socket.to(`channel:${data.channelId}`).emit('user-typing', { userId, isTyping: data.isTyping });
    }
  });


  socket.on('join-voice-channel', async (channelId: string) => {
    try {
      const roomName = `voice:${channelId}`;
      socket.join(roomName);
      console.log(`User ${socket.id} joined voice channel ${channelId}`);
      
      const room = io.sockets.adapter.rooms.get(roomName);
      const otherSocketIds = room ? Array.from(room).filter(id => id !== socket.id) : [];
      
      const otherUsers = await Promise.all(
        otherSocketIds.map(async (socketId) => {
          const uId = onlineUsers.get(socketId);
          if (!uId) return null;
          
          try {
             const userDetail = await prisma.user.findUnique({
               where: { id: uId },
               select: { id: true, username: true, imageUrl: true }
             });
             return userDetail ? { socketId, ...userDetail } : { socketId, id: uId, username: 'Peer', imageUrl: null };
          } catch(e) {
             console.error("Prisma error in voice-channel fetch:", e);
             return { socketId, id: uId, username: 'Unknown', imageUrl: null };
          }
        })
      );
      
      const validUsers = otherUsers.filter(u => u !== null);
      socket.emit('voice-users', validUsers);
    } catch(e) {
      console.error("Join voice channel failed:", e);
    }
  });

  socket.on('voice-offer', (data: { targetSocketId: string, offer: any, callerInfo?: any }) => {
    io.to(data.targetSocketId).emit('voice-offer', { offer: data.offer, callerId: socket.id, callerInfo: data.callerInfo });
  });

  socket.on('voice-answer', (data: { targetSocketId: string, answer: any }) => {
    io.to(data.targetSocketId).emit('voice-answer', { answer: data.answer, answererId: socket.id });
  });

  socket.on('voice-ice-candidate', (data: { targetSocketId: string, candidate: any }) => {
    io.to(data.targetSocketId).emit('voice-ice-candidate', { candidate: data.candidate, senderId: socket.id });
  });

  socket.on('leave-voice-channel', (channelId: string) => {
    const roomName = `voice:${channelId}`;
    socket.leave(roomName);
    socket.to(roomName).emit('user-left-voice', socket.id);
  });

  socket.on('screen-share-request', async (data: { targetSocketId: string }) => {
    const userId = onlineUsers.get(socket.id);
    if (!userId) return;
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { username: true, imageUrl: true }
    });
    
    if (user) {
      io.to(data.targetSocketId).emit('screen-share-request', {
        fromSocketId: socket.id,
        fromUsername: user.username,
        fromImageUrl: user.imageUrl
      });
    }
  });

  socket.on('screen-share-accept', (data: { requestingSocketId: string }) => {
    io.to(data.requestingSocketId).emit('screen-share-accepted', { acceptedBySocketId: socket.id });
  });

  socket.on('screen-share-reject', (data: { requestingSocketId: string }) => {
    io.to(data.requestingSocketId).emit('screen-share-rejected', { rejectedBySocketId: socket.id });
  });

  socket.on('disconnecting', () => {
    // Notify all voice channels that this peer is leaving
    for (const room of socket.rooms) {
      if (room.startsWith('voice:')) {
        socket.to(room).emit('user-left-voice', socket.id);
      }
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if (userId) {
      onlineUsers.delete(userId);
      io.emit('user-status', { userId, status: 'offline' });
    }
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
