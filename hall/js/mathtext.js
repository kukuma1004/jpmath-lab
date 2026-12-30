// 학생 글을 그대로 두고, 그 안의 수식 표기만 읽기 좋게 보여 준다. 해석에 실패하면 원문 글자를 그대로 둔다.
const DELIM=/\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]|\$\$([^$]+?)\$\$|\$([^$\n]+?)\$/g;
const BARE=/(?:\\text\{[^}\n]*\}|[^\uAC00-\uD7A3\u3131-\u318E\n])*\\[a-zA-Z]+(?:\\text\{[^}\n]*\}|[^\uAC00-\uD7A3\u3131-\u318E\n])*/g;
export function segments(text,tex){const out=[],put=s=>{if(s)out.push({s})};
  const bare=s=>{let last=0;for(const m of s.matchAll(BARE)){let run=m[0],a=m.index;const lead=run.match(/^[\s,.:;·]*/)[0].length;run=run.slice(lead);a+=lead;let end=run.length;while(end&&/[\s,.:;]/.test(run[end-1]))end--;let body=run.slice(0,end);const un=c=>(body.match(/\(/g)||[]).length-(body.match(/\)/g)||[]).length;
      if(un()>0&&body[0]==='('){body=body.slice(1);a++}else if(un()<0&&body.at(-1)===')')body=body.slice(0,-1);if(!/\\[a-zA-Z]/.test(body))continue;const html=tex(body);if(html){put(s.slice(last,a));out.push({html,s:body});last=a+body.length}}put(s.slice(last))};
  let last=0;for(const m of text.matchAll(DELIM)){const html=tex(m[1]??m[2]??m[3]??m[4]);if(!html)continue;bare(text.slice(last,m.index));out.push({html,s:m[0]});last=m.index+m[0].length}bare(text.slice(last));return out}
