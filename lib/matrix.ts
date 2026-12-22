export const stations = [
  {name:"Earth Mega-City Hub", world:"Earth", model:"earth", state:"Primary", action:"Initialize 5-scale Matrix",
    info:"Explore five linked twin models, biometric scans, layer transfer and the simulation console."},
  {name:"Lunar Base Alpha", world:"Moon", model:"moon", state:"Stable", action:"Execute QML analytics",
    info:"Compare illustrative compute times and open the cardiac and lipid scanners."},
  {name:"Mars Colony Prime", world:"Mars", model:"mars", state:"Degraded signal", action:"Calculate Hamiltonian circuits",
    info:"Follow a signal across nine orbital relay nodes and back to the starting station."},
];

export const twins = [
  ["Biological","human","Biometric scans and digital twin mapping"],
  ["Genomic","dna","Double helix model"],
  ["Neural","brain","Neural activity model"],
  ["Behavioral","swarm","Behavioral inputs and agent movement"],
  ["Environmental","earth","Planetary environment model"],
] as const;

export function scaling(n:number,noise:number,correction:number) {
  const classical=n*0.05;
  const quantum=Math.sqrt(n)*2.5*(1+noise/100)*(1+correction/100);
  const percent=Math.abs((classical-quantum)*100/classical);
  return {classical,quantum,percent};
}

// A three-by-three grid with one additional long-distance return relay.
export function neighbors(a:number,b:number) {
  const gridDistance=Math.abs(Math.floor(a/3)-Math.floor(b/3))+Math.abs(a%3-b%3);
  return gridDistance===1 || (a===0 && b===6) || (a===6 && b===0);
}

export function findCircuit(start:number):number[] {
  if(!Number.isInteger(start) || start<0 || start>8) return [];
  const path=[start];
  function visit():boolean {
    const from=path[path.length-1];
    if(path.length===9) return neighbors(from,start);
    for(let to=0;to<9;to++) {
      if(!neighbors(from,to) || path.includes(to)) continue;
      path.push(to);
      if(visit()) return true;
      path.pop();
    }
    return false;
  }
  return visit()?[...path,start]:[];
}
