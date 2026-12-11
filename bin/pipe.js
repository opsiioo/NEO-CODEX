export function pipe(child){
  let seq=0,buffer='',pending=new Map();
  const tx=child.stdio[3],rx=child.stdio[4];
  function disconnect(){
    for(const op of pending.values())op.reject(Error('客户端已关闭或不支持私有通道。'));
    pending.clear();
  }
  rx.on('error',disconnect);tx.on('error',disconnect);child.on('exit',disconnect);
  const port={
    onEvent:()=>{},
    send(method,params={},sessionId){
      return new Promise((yes,no)=>{
        if(!tx.writable)return no(Error('无法连接客户端。'));
        const id=++seq,timer=setTimeout(()=>{pending.delete(id);no(Error('客户端未响应私有通道。'))},15000);
        pending.set(id,{resolve:v=>{clearTimeout(timer);yes(v)},reject:e=>{clearTimeout(timer);no(e)}});
        tx.write(JSON.stringify({id,method,params,sessionId})+'\0');
      });
    },
    close(){disconnect();tx.destroy();rx.destroy();child.unref()}
  };
  rx.setEncoding('utf8').on('data',data=>{
    buffer+=data;let pos;
    while((pos=buffer.indexOf('\0'))!==-1){
      const part=buffer.slice(0,pos);buffer=buffer.slice(pos+1);if(!part)continue;
      let msg;try{msg=JSON.parse(part)}catch{continue}
      if(!msg.id){port.onEvent(msg);continue}
      const op=pending.get(msg.id);if(!op)continue;
      pending.delete(msg.id);
      if(msg.error)op.reject(Error(msg.error.message));else op.resolve(msg.result);
    }
  });
  return port;
}
