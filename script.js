let localVideo = document.getElementById('localVideo');
let remoteVideo = document.getElementById('remoteVideo');
let startBtn = document.getElementById('startBtn');
let callBtn = document.getElementById('callBtn');
let answerBtn = document.getElementById('answerBtn');
let offerBox = document.getElementById('offerBox');
let answerBox = document.getElementById('answerBox');

let localStream;
let peerConnection;

const servers = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
};

startBtn.onclick = async () => {
  localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  localVideo.srcObject = localStream;
  alert("Camera started!");
};

callBtn.onclick = async () => {
  peerConnection = new RTCPeerConnection(servers);
  localStream.getTracks().forEach(track => peerConnection.addTrack(track, localStream));

  peerConnection.ontrack = (event) => {
    remoteVideo.srcObject = event.streams[0];
  };

  peerConnection.onicecandidate = (event) => {
    if (event.candidate) return;
    offerBox.value = JSON.stringify(peerConnection.localDescription);
  };

  const offer = await peerConnection.createOffer();
  await peerConnection.setLocalDescription(offer);
};

answerBtn.onclick = async () => {
  peerConnection = new RTCPeerConnection(servers);
  localStream.getTracks().forEach(track => peerConnection.addTrack(track, localStream));

  peerConnection.ontrack = (event) => {
    remoteVideo.srcObject = event.streams[0];
  };

  const offer = JSON.parse(offerBox.value);
  await peerConnection.setRemoteDescription(offer);

  const answer = await peerConnection.createAnswer();
  await peerConnection.setLocalDescription(answer);

  peerConnection.onicecandidate = (event) => {
    if (event.candidate) return;
    answerBox.value = JSON.stringify(peerConnection.localDescription);
  };
};

// For the caller: paste the answer and connect
answerBox.addEventListener('change', async () => {
  if (!peerConnection.currentRemoteDescription && answerBox.value.trim() !== "") {
    const answer = JSON.parse(answerBox.value);
    await peerConnection.setRemoteDescription(answer);
    alert("Connection established!");
  }
});
