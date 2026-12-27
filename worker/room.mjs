export async function room(req,b){
 const {code,id,op,name,pic,n,mode,i,j,round}=await req.json(),reply=x=>Response.json(x),err=error=>reply({error})
 if(!/^[A-Z0-9]{7}$/.test(code)||!/^[-a-f0-9]{36}$/.test(id))return err("Check the room code")
 let key="games/"+code
 for(let t=0;t<6;t++){
 let obj=await b.get(key),s=obj&&await obj.json(),now=Date.now()
 if(s&&now-s.created>7200000){await b.delete(key);return err("Room expired")}
 if(op==="create"&&!s)s={created:now,players:[],host:id,round:0}
 if(!s)return err("Room not found")
 let p=s.players.find(x=>x.id===id),save=false
 if(!p&&["join","create"].includes(op)){
 if(s.start||s.players.length>=8)return err("Room full or already playing")
 p={id,name:String(name||"Guest").slice(0,18),wins:0};s.players.push(p);save=true
 }
 if(!p)return err("Join again")
 if(op==="start"&&id===s.host&&!s.start&&[3,4,5,6].includes(n)&&typeof pic==="string"&&pic.length<900000&&(pic==="scene.svg"||pic==="Shahrukh.Khan.jpg"||pic==="ShahrukhKhan.jpg"||/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(pic))){
 let a=Array.from({length:n*n},(_,k)=>k)
 for(let k=a.length-1;k;k--){let l=Math.floor(Math.random()*k);[a[k],a[l]]=[a[l],a[k]]}
 Object.assign(s,{pic,n,mode,start:now+(mode==="Blind"?1300:6200),round:s.round+1,win:null,team:a})
 s.players.forEach(x=>{x.a=a.slice();x.moves=0});save=true
 }
 let board=s.mode==="Together"?s.team:p.a
 if(op==="swap"&&s.start&&round===s.round&&now>=s.start&&!s.win&&[i,j].every(k=>Number.isInteger(k)&&k>=0&&k<board.length)&&i!==j){
 ;[board[i],board[j]]=[board[j],board[i]];p.moves++;save=true
 if(board.every((v,k)=>v===k)){s.win={name:s.mode==="Together"?"Team":p.name,time:now-s.start};for(let x of s.players)if(x===p||s.mode==="Together")x.wins++}
 }
 if(op==="next"&&s.host===id&&s.start){
 if(s.win)s.host=s.players[(s.players.indexOf(p)+1)%s.players.length].id
 s.start=null;s.pic=null;s.win=null;save=true
 }
 if(op==="close"&&id===s.host){await b.delete(key);return reply({closed:true})}
 if(save&&!await b.put(key,JSON.stringify(s),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:"*"}}))continue
 return reply({now,start:s.start,round:s.round,win:s.win,mode:s.mode,n:s.n,pic:s.start&&(round!==s.round||op==="start")?s.pic:null,host:s.host===id,a:board,moves:p.moves,players:s.players.map(x=>({name:x.name,host:x.id===s.host,wins:x.wins,score:(s.mode==="Together"?s.team:x.a)?.filter((v,k)=>v===k).length}))})
 }
 return err("Busy, try again")
}
