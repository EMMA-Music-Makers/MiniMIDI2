import { SerialMessage } from '../types';

export type SerialCallback = (message: SerialMessage) => void;

export class SerialService {
  private port: SerialPort | null = null;
  private reader: ReadableStreamDefaultReader<string> | null = null;
  private callbacks: SerialCallback[] = [];
  private isConnected = false;

  async connect(): Promise<boolean> {
    try {
      this.port = await (navigator as any).serial.requestPort();
      await this.port!.open({ baudRate: 115200 });

      const textDecoder = new TextDecoderStream();
      const readableStreamClosed = this.port!.readable!.pipeTo(textDecoder.writable);

      this.reader = textDecoder.readable.getReader();
      this.isConnected = true;

      this.emit({
        type: 'READY'
      });

      this.startReading();
      return true;
    } catch (error) {
      console.error('Serial connection error:', error);
      this.emit({
        type: 'ERROR',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return false;
    }
  }

  private async startReading(): Promise<void> {
    if (!this.reader) return;

    let buffer = '';

    try {
      while (this.isConnected) {
        const { value, done } = await this.reader.read();

        if (done) {
          this.isConnected = false;
          break;
        }

        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed) {
            this.parseMessage(trimmed);
          }
        }
      }
    } catch (error) {
      console.error('Serial reading error:', error);
      this.isConnected = false;
    }
  }

  private parseMessage(line: string): void {
    const parts = line.split(' ');
    const messageType = parts[0];

    try {
      if (messageType === 'TELEMETRY') {
        this.emit({
          type: 'TELEMETRY',
          instrumentId: parseInt(parts[1]),
          battery: parseInt(parts[2]),
          rssiInstrument: parseInt(parts[3]),
          rssiReceptor: parseInt(parts[4]),
          set: parseInt(parts[5])
        });
      } else if (messageType === 'ACTIVITY') {
        const instrumentId = parseInt(parts[1]);
        const element = parseInt(parts[2]);
        const value = parseInt(parts[3]);
        console.log(`📨 ACTIVITY received: ID=${instrumentId}, Element=${element}, Value=${value}`);
        this.emit({
          type: 'ACTIVITY',
          instrumentId: instrumentId,
          element: element,
          value: value
        });
      } else if (messageType === 'READY') {
        this.emit({
          type: 'READY'
        });
      } else {
        console.log('Unknown message:', line);
      }
    } catch (error) {
      console.error('Parse error:', line, error);
    }
  }

  private emit(message: SerialMessage): void {
    this.callbacks.forEach(callback => callback(message));
  }

  subscribe(callback: SerialCallback): () => void {
    this.callbacks.push(callback);
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
    };
  }

  async disconnect(): Promise<void> {
    this.isConnected = false;
    if (this.reader) {
      try {
        await this.reader.cancel();
      } catch (error) {
        console.error('Error canceling reader:', error);
      }
    }
    if (this.port) {
      try {
        await this.port.close();
      } catch (error) {
        console.error('Error closing port:', error);
      }
      this.port = null;
    }
  }

  isPortConnected(): boolean {
    return this.isConnected;
  }
}

export const serialService = new SerialService();

// Type definitions for Web Serial API
declare global {
  interface Navigator {
    serial: SerialPort;
  }

  interface SerialPort {
    readable: ReadableStream<Uint8Array> | null;
    writable: WritableStream<Uint8Array> | null;
    open(options: SerialOptions): Promise<void>;
    close(): Promise<void>;
  }

  interface SerialOptions {
    baudRate: number;
  }
}
