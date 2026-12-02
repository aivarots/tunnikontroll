// Optional. Phones connect to the teacher's browser tab directly (WebRTC). On most school and mobile
// networks STUN is enough. If phones on some network never get past "Ühendan…", the network blocks
// direct connections and a TURN server is needed: put it here, e.g.
//   window.TK_ICE = [{urls: "stun:stun.l.google.com:19302"},
//                    {urls: "turn:<host>:443?transport=tcp", username: "<user>", credential: "<password>"}];
// A TURN server relays the encrypted connection; it does not store anything.
window.TK_ICE = [];
