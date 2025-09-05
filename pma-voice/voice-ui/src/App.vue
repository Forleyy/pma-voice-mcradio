<template>
  <body>
    <audio id="audio_on" src="mic_click_on.ogg"></audio>
    <audio id="audio_off" src="mic_click_off.ogg"></audio>
    <div v-if="voice.uiEnabled && hudVisible" class="voiceInfo card">
      <div class="row">
        <span class="title">📻 RADIO</span>
        <span class="dot" :class="{ on: voice.talkingOn !== '' }" />
      </div>
      <div class="row" v-if="voice.callInfo !== 0">
        <span class="badge call" :class="{ active: voice.talking }">CALL</span>
        <span class="value">En cours</span>
      </div>
      <div class="row" v-if="voice.radioEnabled && voice.radioChannel !== 0">
        <span class="badge pri" :class="{ active: voice.talkingOn==='primary' }">PRI</span>
        <span class="value">{{ voice.radioChannel }} MHz</span>
      </div>
      <div class="row" v-if="voice.radioEnabled && voice.secondaryRadioChannel !== 0">
        <span class="badge sec" :class="{ active: voice.talkingOn==='secondary' }">SEC</span>
        <span class="value">{{ voice.secondaryRadioChannel }} MHz</span>
      </div>
      <div class="row" v-if="voice.radioEnabled && voice.ATCRadioChannel !== 0">
        <span class="badge atc" :class="{ active: voice.talkingOn==='atc' }">VEH</span>
        <span class="value">{{ voice.ATCRadioChannel }} MHz</span>
      </div>
    </div>
  </body>
  
</template>

<script setup>
import { reactive, ref, onMounted } from "vue";

const voice = reactive({
  uiEnabled: true,
  voiceModes: [],
  voiceMode: 0,
  radioChannel: 0,
  secondaryRadioChannel: 0,
  ATCRadioChannel: 0,
  radioEnabled: true,
  usingRadio: false,
  callInfo: 0,
  talking: false,
  talkingOn: "",
});

const hudVisible = ref(true);

onMounted(() => {
  window.addEventListener("message", (event) => {
    const data = event.data;

    if (data.uiEnabled !== undefined) voice.uiEnabled = data.uiEnabled;
    if (data.voiceModes !== undefined) {
      voice.voiceModes = JSON.parse(data.voiceModes);
      let voiceModes = [...voice.voiceModes];
      voiceModes.push([0.0, "Custom"]);
      voice.voiceModes = voiceModes;
    }
    if (data.voiceMode !== undefined) voice.voiceMode = data.voiceMode;
    if (data.radioChannel !== undefined) voice.radioChannel = data.radioChannel;
    if (data.secondaryRadioChannel !== undefined) voice.secondaryRadioChannel = data.secondaryRadioChannel;
    if (data.ATCRadioChannel !== undefined) voice.ATCRadioChannel = data.ATCRadioChannel;
    if (data.radioEnabled !== undefined) voice.radioEnabled = data.radioEnabled;
    if (data.callInfo !== undefined) voice.callInfo = data.callInfo;
    if (data.usingRadio !== undefined && data.usingRadio !== voice.usingRadio) voice.usingRadio = data.usingRadio;
    if (data.talking !== undefined && !voice.usingRadio) voice.talking = data.talking;
    if (data.talkingOn !== undefined) voice.talkingOn = data.talkingOn;
  if (data.radioUiVisible !== undefined) hudVisible.value = !!data.radioUiVisible;

    if (data.sound && voice.radioEnabled && voice.radioChannel !== 0) {
      let click = document.getElementById(data.sound);
      click.load();
      click.volume = data.volume;
      click.play().catch(() => {});
    }
  });

  fetch(`https://${GetParentResourceName()}/uiReady`, { method: "POST" });
});
</script>

<style>
:root {
  --v-bg: rgba(10, 14, 18, 0.55);
  --v-bd: rgba(255, 255, 255, 0.08);
  --v-fg: #ffffff;
  --v-ac: #ffd54a;
  --v-pri: #6ec1ff;
  --v-sec: #b388ff;
  --v-atc: #80cbc4;
}
.voiceInfo.card {
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
  position: fixed;
  bottom: 20px;
  right: 24px;
  min-width: 180px;
  background: var(--v-bg);
  border: 1px solid var(--v-bd);
  border-radius: 10px;
  padding: 8px 10px;
  color: var(--v-fg);
  pointer-events: none;
  z-index: 9999;
  backdrop-filter: blur(6px);
}
.row { display: flex; align-items: center; gap: 8px; line-height: 1; margin: 2px 0; }
.title { font-size: 12px; letter-spacing: .8px; text-transform: uppercase; opacity: .9; }
.dot { margin-left: auto; width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,.25); box-shadow: 0 0 0 0 rgba(255,213,74,.6); transition: transform .2s ease; }
.dot.on { background: var(--v-ac); box-shadow: 0 0 0 3px rgba(255,213,74,.08); }
.badge { font-size: 11px; font-weight: 700; padding: 3px 6px; border-radius: 6px; background: rgba(255,255,255,.08); letter-spacing: .3px; }
.badge.pri { color: var(--v-pri); }
.badge.sec { color: var(--v-sec); }
.badge.atc { color: var(--v-atc); }
.badge.call { color: #ff8a80; }
.badge.active { color: #111; background: var(--v-ac); }
.value { font-size: 12px; margin-left: 2px; opacity: .95; }
</style>
