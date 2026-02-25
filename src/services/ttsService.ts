/**
 * MyBookReader - TTS 朗讀服務
 */

import * as Speech from 'expo-speech';

export interface TTSOptions {
  pitch?: number;
  rate?: number;
  language?: string;
}

class TTSService {
  private isSpeaking: boolean = false;
  private currentText: string = '';
  private onStartCallback?: () => void;
  private onDoneCallback?: () => void;
  private onStoppedCallback?: () => void;

  /**
   * 朗讀文字
   */
  async speak(text: string, options: TTSOptions = {}): Promise<void> {
    // 如果正在朗讀，先停止
    if (this.isSpeaking) {
      await this.stop();
    }

    this.currentText = text;
    this.isSpeaking = true;

    return new Promise((resolve, reject) => {
      Speech.speak(text, {
        pitch: options.pitch || 1.0,
        rate: options.rate || 1.0,
        language: options.language || 'zh-TW',
        onStart: () => {
          this.isSpeaking = true;
          this.onStartCallback?.();
        },
        onDone: () => {
          this.isSpeaking = false;
          this.onDoneCallback?.();
          resolve();
        },
        onStopped: () => {
          this.isSpeaking = false;
          this.onStoppedCallback?.();
          resolve();
        },
        onError: (error) => {
          this.isSpeaking = false;
          reject(error);
        },
      });
    });
  }

  /**
   * 停止朗讀
   */
  async stop(): Promise<void> {
    if (this.isSpeaking) {
      await Speech.stop();
      this.isSpeaking = false;
    }
  }

  /**
   * 暫停朗讀
   */
  async pause(): Promise<void> {
    // expo-speech 不支援暫停，這裡用停止代替
    await this.stop();
  }

  /**
   * 檢查是否正在朗讀
   */
  getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  /**
   * 設定回調函數
   */
  setOnStart(callback: () => void): void {
    this.onStartCallback = callback;
  }

  setOnDone(callback: () => void): void {
    this.onDoneCallback = callback;
  }

  setOnStopped(callback: () => void): void {
    this.onStoppedCallback = callback;
  }

  /**
   * 獲取可用的語音列表
   */
  async getVoices(): Promise<Speech.Voice[]> {
    return await Speech.getAvailableVoicesAsync();
  }

  /**
   * 檢查是否支援指定語言
   */
  async isLanguageAvailable(language: string): Promise<boolean> {
    const voices = await this.getVoices();
    return voices.some(voice => voice.language === language);
  }
}

export const ttsService = new TTSService();
export default ttsService;
