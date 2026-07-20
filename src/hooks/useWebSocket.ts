import { useCallback, useEffect, useRef } from 'react';
import { Client, type StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuthStore } from '../stores/authStore';
import { useRealtimeStore } from '../stores/realtimeStore';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';
const RECONNECT_DELAY = 3000;

let globalClient: Client | null = null;
let globalClientToken: string | null = null;
let globalSubscriptions = new Set<StompSubscription>();

function getValidJwtToken(token: string | null): string | null {
  const value = token?.trim();
  if (!value || value === 'undefined' || value === 'null') return null;

  const parts = value.split('.');
  if (parts.length !== 3 || parts.some((part) => part.trim().length === 0)) return null;

  return value;
}

function unsubscribeAll() {
  globalSubscriptions.forEach((subscription) => {
    subscription.unsubscribe();
  });
  globalSubscriptions = new Set();
}

function deactivateGlobalClient() {
  unsubscribeAll();

  if (globalClient) {
    globalClient.reconnectDelay = 0;
    void globalClient.deactivate();
  }

  globalClient = null;
  globalClientToken = null;
}

export function useWebSocket() {
  const clientRef = useRef<Client | null>(null);
  const { token } = useAuthStore();
  const { setConnected } = useRealtimeStore();
  const validToken = getValidJwtToken(token);

  useEffect(() => {
    if (!validToken) {
      deactivateGlobalClient();
      clientRef.current = null;
      setConnected(false);
      return;
    }

    if (globalClient && globalClientToken !== validToken) {
      deactivateGlobalClient();
    }

    if (globalClient?.active && globalClientToken === validToken) {
      clientRef.current = globalClient;
      return;
    }

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL) as WebSocket,
      connectHeaders: { Authorization: `Bearer ${validToken}` },
      reconnectDelay: RECONNECT_DELAY,
      onConnect: () => {
        setConnected(true);
        globalClient = client;
        globalClientToken = validToken;
      },
      onDisconnect: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
      onStompError: () => {
        client.reconnectDelay = 0;
        setConnected(false);
        void client.deactivate();
      },
    });

    client.activate();
    clientRef.current = client;
    globalClient = client;
    globalClientToken = validToken;

    return () => {
      if (clientRef.current === client) {
        deactivateGlobalClient();
        clientRef.current = null;
        setConnected(false);
      }
    };
  }, [validToken, setConnected]);

  const subscribe = useCallback((destination: string, callback: (body: unknown) => void): StompSubscription | null => {
    const client = clientRef.current || globalClient;
    if (!client?.connected) return null;

    const subscription = client.subscribe(destination, (msg) => {
      try {
        callback(JSON.parse(msg.body));
      } catch {
        /* ignore */
      }
    });
    globalSubscriptions.add(subscription);

    return {
      ...subscription,
      unsubscribe: () => {
        globalSubscriptions.delete(subscription);
        subscription.unsubscribe();
      },
    };
  }, []);

  return { subscribe, connected: useRealtimeStore((s) => s.connected) };
}
