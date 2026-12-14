export const clean = text => Array.from(text.normalize('NFKC').replace(/[\p{P}\s]/gu,''));

// Align from the end so an insertion doesn't turn the rest into substitutions.
export function hanziDiff(expected, input) {
  const a = clean(expected), b = clean(input);
  const d = Array.from({length:a.length+1},()=>Array(b.length+1));
  for (let i=a.length;i>=0;i--) {
    for (let j=b.length;j>=0;j--) {
      d[i][j] = i===a.length ? b.length-j : j===b.length ? a.length-i :
        a[i]===b[j] ? d[i+1][j+1] : 1+Math.min(d[i+1][j],d[i][j+1],d[i+1][j+1]);
    }
  }
  const edits=[];
  let i=0,j=0;
  while (i<a.length || j<b.length) {
    const pos=i+1;
    if (a[i]===b[j]) { i++; j++; }
    else if (d[i][j]===1+d[i+1]?.[j+1]) edits.push({pos,type:'swap',value:b[j++]+' → '+a[i++]});
    else if (d[i][j]===1+d[i+1]?.[j]) edits.push({pos,type:'missing',value:a[i++]});
    else edits.push({pos:j+1,type:'extra',value:b[j++]});
  }
  return edits;
}
