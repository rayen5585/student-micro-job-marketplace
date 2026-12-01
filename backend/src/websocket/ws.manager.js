const { WebSocketServer, WebSocket } = require('ws');
const Message = require('../modules/messages/message.model');
const User = require('../modules/users/user.model');
const Proposal = require('../modules/proposals/proposal.model');
const Job = require('../modules/jobs/job.model');
const notifications = require('../modules/notifications/notification.service');

let wss = null;
// Map: ws -> { userId, proposalId, isAlive }
const clients = new Map();

function initWebSocket(server) {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    clients.set(ws, { userId: null, proposalId: null, isAlive: true });

    ws.on('pong', () => {
      const meta = clients.get(ws);
      if (meta) meta.isAlive = true;
    });

    ws.on('message', async (raw) => {
      try {
        const data = JSON.parse(raw.toString());
        await handleClientMessage(ws, data);
      } catch (err) {
        console.error('WS message error:', err.message);
        sendSafe(ws, { type: 'error', message: 'Invalid payload format' });
      }
    });

    ws.on('close', () => {
      clients.delete(ws);
    });

    ws.on('error', (err) => {
      console.warn('WS socket error:', err.message);
      clients.delete(ws);
    });

    // Send connection established handshake
    sendSafe(ws, {
      type: 'connected',
      message: 'Real-time WebSocket chat session established',
      timestamp: new Date().toISOString()
    });
  });

  // Heartbeat ping interval every 25 seconds to keep connection alive permanently
  const pingInterval = setInterval(() => {
    if (!wss) return;
    for (const [ws, meta] of clients.entries()) {
      if (!meta.isAlive) {
        ws.terminate();
        clients.delete(ws);
        continue;
      }
      meta.isAlive = false;
      try {
        ws.ping();
      } catch {
        ws.terminate();
        clients.delete(ws);
      }
    }
  }, 25000);

  wss.on('close', () => clearInterval(pingInterval));

  console.log('⚡ WebSocket real-time chat server mounted at /ws');
  return wss;
}

async function handleClientMessage(ws, data) {
  const meta = clients.get(ws) || { userId: null, proposalId: null, isAlive: true };

  switch (data.type) {
    case 'auth':
    case 'init': {
      meta.userId = Number(data.userId);
      clients.set(ws, meta);
      sendSafe(ws, { type: 'auth_ok', userId: meta.userId });
      break;
    }

    case 'join_proposal': {
      const pid = Number(data.proposalId);
      meta.proposalId = pid;
      if (data.userId) meta.userId = Number(data.userId);
      clients.set(ws, meta);
      sendSafe(ws, { type: 'joined_proposal', proposalId: pid });
      break;
    }

    case 'leave_proposal': {
      meta.proposalId = null;
      clients.set(ws, meta);
      break;
    }

    case 'typing': {
      const pid = Number(data.proposalId);
      const uid = Number(data.userId || meta.userId);
      const isTyping = Boolean(data.isTyping);
      // Broadcast to others in the same proposal
      broadcastToProposal(pid, {
        type: 'typing',
        proposalId: pid,
        userId: uid,
        isTyping
      }, ws);
      break;
    }

    case 'send_message': {
      const proposalId = Number(data.proposalId);
      const senderId = Number(data.senderId || meta.userId);
      const body = String(data.body || '').trim();

      if (!proposalId || !senderId || !body) {
        return sendSafe(ws, { type: 'error', message: 'Missing proposalId, senderId or body' });
      }

      // Persist in DB
      const message = await Message.create({
        proposalId,
        senderId,
        body
      });

      const sender = await User.findByPk(senderId, { attributes: ['id', 'name'] });

      const msgPayload = {
        id: message.id,
        proposalId,
        senderId,
        body: message.body,
        createdAt: message.createdAt,
        sender: sender ? { id: sender.id, name: sender.name } : { id: senderId, name: `User #${senderId}` }
      };

      // Broadcast to all participants in this proposal
      broadcastToProposal(proposalId, {
        type: 'new_message',
        proposalId,
        message: msgPayload
      });

      // Notify the recipient user
      try {
        const proposal = await Proposal.findByPk(proposalId, {
          include: [{ model: Job, as: 'job' }]
        });
        if (proposal && proposal.job) {
          const isFreelancer = Number(proposal.freelancerId) === Number(senderId);
          const recipientId = isFreelancer ? proposal.job.postedBy : proposal.freelancerId;

          notifyUser(recipientId, {
            type: 'inbox_update',
            proposalId,
            jobTitle: proposal.job.title,
            lastMessage: body,
            senderName: sender?.name || 'Peer'
          });

          await notifications.notify(
            recipientId,
            `New message about "${proposal.job.title}"`,
            `/proposals/chat/${proposal.id}`
          ).catch(() => {});
        }
      } catch (e) {
        console.warn('Notification trigger warning:', e.message);
      }

      break;
    }

    case 'ping': {
      sendSafe(ws, { type: 'pong', timestamp: Date.now() });
      break;
    }

    default:
      break;
  }
}

function broadcastToProposal(proposalId, payload, excludeWs = null) {
  const json = JSON.stringify(payload);
  for (const [ws, meta] of clients.entries()) {
    if (ws !== excludeWs && ws.readyState === WebSocket.OPEN && Number(meta.proposalId) === Number(proposalId)) {
      try {
        ws.send(json);
      } catch {}
    }
  }
}

function notifyUser(userId, payload) {
  const json = JSON.stringify(payload);
  for (const [ws, meta] of clients.entries()) {
    if (ws.readyState === WebSocket.OPEN && Number(meta.userId) === Number(userId)) {
      try {
        ws.send(json);
      } catch {}
    }
  }
}

function sendSafe(ws, payload) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    try {
      ws.send(JSON.stringify(payload));
    } catch {}
  }
}

module.exports = {
  initWebSocket,
  broadcastToProposal,
  notifyUser
};
