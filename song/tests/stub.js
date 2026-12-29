// stand-ins for the microphone, so that the screens can be looked at without one
(()=>{const t=CORE.tunes.find(t=>t.name===(new URLSearchParams(location.search).get('tune')||'Greensleeves'));
const line=[];for(const [n,l] of t.parts[0].list){for(let i=0;i<l*18;i++)line.push(n-7+Math.sin(i)/6)}
const odd=[];for(let i=0;i<500;i++)odd.push(55+6*Math.sin(i/17)+3*Math.sin(i/7.3)+2*Math.sin(i/41));
SOUND.can=()=>true;SOUND.listen=async(most,draw)=>{let k=0,ok;const src=window.unknown?odd:line,done=new Promise(o=>ok=o);const i=setInterval(()=>{k+=8;draw(src.slice(0,k),.05+.05*Math.sin(k),k/50)},40);return{stop(){clearInterval(i);ok({blob:new Blob(['x'],{type:'audio/mp4'}),line:src.slice(0,450),loud:.1})},done}};
})();
