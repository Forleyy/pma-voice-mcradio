<template>
  <body>
    <audio id="audio_on" src="mic_click_on.ogg"></audio>
    <audio id="audio_off" src="mic_click_off.ogg"></audio>
    <div v-if="voice.uiEnabled" class="voiceInfo">
      <p v-if="voice.callInfo !== 0" :class="{ talking: voice.talking }">
        [Call]
      </p>
      <p
        v-if="voice.radioEnabled && voice.radioChannel !== 0"
        :style="{ color: voice.talkingOn === 'primary' ? 'yellow' : '' }"
      >
        {{ voice.radioChannel }} MHz [Primaire]
      </p>
      <p
        v-if="voice.radioEnabled && voice.secondaryRadioChannel !== 0"
        :style="{ color: voice.talkingOn === 'secondary' ? 'yellow' : '' }"
      >
        {{ voice.secondaryRadioChannel }} MHz [Secondaire]
      </p>
      <p
        v-if="voice.radioEnabled && voice.ATCRadioChannel !== 0"
        :style="{ color: voice.talkingOn === 'atc' ? 'yellow' : '' }"
      >
        {{ voice.ATCRadioChannel }} MHz [VEHICULE]
      </p>

    </div>
  </body>
</template>

<script setup>
import { reactive, onMounted } from "vue";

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
    talkingOn: "", // <-- Ajouté
});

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
.voiceInfo {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  position: fixed;
  text-align: right;
  bottom: 20px;
  right: 30px;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  pointer-events: none;
  z-index: 9999;
}
.talking {
  color: hsla(0,0%,100%,.822);
}
p {
  margin: 0;
}
</style>
