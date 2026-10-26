const net = require('net');
const crypto = require('crypto');

// Pool of registered Discord Application Client IDs
const CLIENT_ID_POOL = [
  '1219747209707327578', // Anilili Official
  '1077678523916959824', // Anime Player
  '706604620073271377',  // AniList Media
  '1142277434522157076', // Anilili Node
  '803360416953270313'   // Media Streaming
];

class DiscordRPC {
  constructor(clientId = CLIENT_ID_POOL[0]) {
    this.clientId = clientId;
    this.appName = 'Anilili';
    this.socket = null;
    this.isConnected = false;
    this.isConnecting = false;
    this.currentActivity = null;
    this.pipeIndex = 0;
    this.enabled = true;
    this.poolIndex = 0;
    this.lastError = null;
    this.connectedUser = null;
    this.userRpcCode = this.generateUserRpcCode();
    // Continuous timestamp counting up as long as inside the app
    this.appStartTimestamp = Math.floor(Date.now() / 1000);
  }

  generateUserRpcCode() {
    const bytes = crypto.randomBytes ? crypto.randomBytes(4).toString('hex').toUpperCase() : Math.random().toString(16).substring(2, 10).toUpperCase();
    return `RPC-ANI-${bytes}`;
  }

  setUserRpcCode(code) {
    if (code && typeof code === 'string') {
      this.userRpcCode = code.trim();
    }
  }

  setClientId(id) {
    if (id && id !== this.clientId) {
      this.clientId = id;
      this.disconnect();
      if (this.enabled) this.connect();
    }
  }

  getIdleActivity() {
    let assets = undefined;
    if (this.customLargeImage) {
      assets = {
        large_image: this.customLargeImage,
        large_text: 'Anilili Anime'
      };
    }

    return {
      name: this.appName,
      type: 3, // 3 = Watching ("Watching Anilili" in Discord)
      details: 'Browsing Anime',
      state: 'In Menu',
      timestamps: {
        start: this.appStartTimestamp // continuous time inside the app
      },
      party: {
        id: this.userRpcCode,
        size: [1, 1]
      },
      ...(assets ? { assets } : {}),
      instance: true
    };
  }

  getWatchingActivity(title, ep, totalEps, coverImage) {
    let stateText = 'Watching';
    if (ep !== undefined && ep !== null) {
      const epNum = parseInt(ep, 10) || 1;
      const epPad = String(epNum).padStart(2, '0');
      const totNum = parseInt(totalEps, 10);
      if (totNum && totNum > 1) {
        const totPad = String(totNum).padStart(2, '0');
        stateText = `${epPad}/${totPad}`;
      } else if (totNum === 1) {
        stateText = '01/01';
      } else {
        stateText = `${epPad}/??`;
      }
    }

    const cleanTitle = (title || 'Anime').trim();
    let assets = undefined;
    if (coverImage && typeof coverImage === 'string' && (coverImage.startsWith('http://') || coverImage.startsWith('https://'))) {
      assets = {
        large_image: coverImage,
        large_text: cleanTitle.length > 120 ? cleanTitle.slice(0, 117) + '...' : cleanTitle
      };
    } else if (this.customLargeImage) {
      assets = {
        large_image: this.customLargeImage,
        large_text: cleanTitle
      };
    }

    return {
      name: this.appName,
      type: 3, // 3 = Watching ("Watching Anilili" in Discord)
      details: cleanTitle.length > 120 ? cleanTitle.slice(0, 117) + '...' : cleanTitle,
      state: stateText, // e.g. "01/12"
      timestamps: {
        start: this.appStartTimestamp // continuous time inside the app
      },
      party: {
        id: this.userRpcCode,
        size: [1, 1]
      },
      ...(assets ? { assets } : {}),
      instance: true
    };
  }

  startAutoConnect() {
    if (this._retryInterval) return;
    this._retryInterval = setInterval(() => {
      if (this.enabled && !this.isConnected && !this.isConnecting) {
        this.connect().then(ok => {
          if (ok && this.currentActivity) {
            this._sendActivity(this.currentActivity);
          }
        });
      }
    }, 10000);
    if (this._retryInterval.unref) this._retryInterval.unref();
  }

  connect() {
    if (!this.enabled) return Promise.resolve(false);
    this.startAutoConnect();
    if (this.isConnected) return Promise.resolve(true);
    if (this.isConnecting) return Promise.resolve(false);
    this.isConnecting = true;

    return new Promise((resolve) => {
      let resolved = false;
      const finish = (result) => {
        if (!resolved) {
          resolved = true;
          this.isConnecting = false;
          resolve(result);
        }
      };

      const tryPipe = (idx) => {
        if (idx > 9) {
          finish(false);
          return;
        }

        const pipePath = process.platform === 'win32'
          ? `\\\\.\\pipe\\discord-ipc-${idx}`
          : `${process.env.XDG_RUNTIME_DIR || process.env.TMPDIR || process.env.TMP || '/tmp'}/discord-ipc-${idx}`;

        let connected = false;
        let socket = null;

        try {
          socket = net.createConnection(pipePath, () => {
            connected = true;
            this.socket = socket;
            this.pipeIndex = idx;
            this.lastError = null;
            this._sendHandshake();
          });
        } catch (err) {
          tryPipe(idx + 1);
          return;
        }

        socket.once('error', (err) => {
          if (!connected) {
            tryPipe(idx + 1);
          } else {
            this.lastError = err.message;
            this.isConnected = false;
          }
        });

        socket.on('data', (data) => {
          this._handleData(data);
          if (this.isConnected) {
            finish(true);
          }
        });

        socket.once('close', () => {
          this.isConnected = false;
          this.isConnecting = false;
          this.socket = null;
          this.connectedUser = null;
        });
      };

      tryPipe(0);
    });
  }

  _sendHandshake() {
    if (!this.socket) return;
    try {
      const payload = Buffer.from(JSON.stringify({ v: 1, client_id: this.clientId }), 'utf8');
      const header = Buffer.alloc(8);
      header.writeInt32LE(0, 0); // Opcode 0: Handshake
      header.writeInt32LE(payload.length, 4);
      this.socket.write(Buffer.concat([header, payload]));
    } catch (e) {
      this.isConnected = false;
      this.lastError = e.message;
    }
  }

  _handleData(data) {
    if (data.length < 8) return;
    try {
      const op = data.readInt32LE(0);
      const len = data.readInt32LE(4);
      const bodyStr = data.subarray(8, 8 + len).toString('utf8');
      const msg = JSON.parse(bodyStr);

      if (msg.evt === 'READY' || (msg.cmd === 'DISPATCH' && msg.data?.user)) {
        this.isConnected = true;
        this.connectedUser = msg.data?.user || { username: 'Discord User' };
        this.lastError = null;
        console.log(`[Discord RPC] Connected as ${this.connectedUser.username} (Client ID: ${this.clientId}, Code: ${this.userRpcCode})`);
        this._sendActivity(this.currentActivity || this.getIdleActivity());
      } else if (msg.evt === 'ERROR') {
        console.warn(`[Discord RPC] Received error from Discord:`, msg.data);
        this.lastError = msg.data?.message || 'Discord RPC Error';
        // Auto-switch to next client ID in pool if current client ID was rejected
        this.poolIndex = (this.poolIndex + 1) % CLIENT_ID_POOL.length;
        this.clientId = CLIENT_ID_POOL[this.poolIndex];
        console.log(`[Discord RPC] Switching to fallback client ID: ${this.clientId}`);
        this.disconnect();
        setTimeout(() => { if (this.enabled) this.connect(); }, 1500);
      }
    } catch (e) {
      console.warn('[Discord RPC] Parse error:', e.message);
    }
  }

  setActivity(activity) {
    if (!this.enabled) return;
    this.currentActivity = activity;
    if (!this.isConnected) {
      this.connect().then(ok => {
        if (ok && this.currentActivity) {
          this._sendActivity(this.currentActivity);
        }
      });
      return;
    }
    this._sendActivity(activity);
  }

  _sendActivity(activity) {
    if (!this.socket || !this.isConnected) return;
    try {
      const nonce = `${this.userRpcCode}-${Date.now()}`;
      const payload = Buffer.from(JSON.stringify({
        cmd: 'SET_ACTIVITY',
        args: {
          pid: process.pid,
          activity: activity || null
        },
        nonce
      }), 'utf8');

      const header = Buffer.alloc(8);
      header.writeInt32LE(1, 0); // Opcode 1: Frame
      header.writeInt32LE(payload.length, 4);
      this.socket.write(Buffer.concat([header, payload]));
    } catch (e) {
      this.lastError = e.message;
      console.warn('[Discord RPC] Send error:', e.message);
    }
  }

  clearActivity() {
    this.currentActivity = null;
    this._sendActivity(null);
  }

  getStatus() {
    return {
      connected: this.isConnected,
      enabled: this.enabled,
      clientId: this.clientId,
      userRpcCode: this.userRpcCode,
      user: this.connectedUser,
      pipeIndex: this.pipeIndex,
      lastError: this.lastError,
      currentActivity: this.currentActivity
    };
  }

  disconnect() {
    if (this._retryInterval) {
      clearInterval(this._retryInterval);
      this._retryInterval = null;
    }
    this.clearActivity();
    if (this.socket) {
      try { this.socket.destroy(); } catch (e) {}
      this.socket = null;
    }
    this.isConnected = false;
    this.isConnecting = false;
    this.connectedUser = null;
  }
}

module.exports = new DiscordRPC();
