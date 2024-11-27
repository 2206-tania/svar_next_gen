// Copyright (c) Microsoft Corporation.
// Licensed under the MIT license.

export class Player { 
    private playbackNode: AudioWorkletNode | null = null;
  
    async init(sampleRate: number) {
      console.log("000")
      const audioContext = new AudioContext({ sampleRate });
      console.log("11")
      await audioContext.audioWorklet.addModule("/playback-worklet.js");
      console.log("2222")
      this.playbackNode = new AudioWorkletNode(audioContext, "playback-worklet");
      console.log("33")
      this.playbackNode.connect(audioContext.destination);
      console.log("44")
    }
  
    play(buffer: Int16Array) {
      if (this.playbackNode) {
        this.playbackNode.port.postMessage(buffer);
      }
    }
  
    clear() {
      if (this.playbackNode) {
        this.playbackNode.port.postMessage(null);
      }
    }
  }
  