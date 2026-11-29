import { buildingBlocked as districtBlocked } from '../core/worldTerrain';
import { NEIGHBORHOOD_PATH, LANDMARKS, BUILDING_AREAS, CAFE_BENCH, roadDistance } from '../core/worldGeometry';
import type { AppState } from '../core/types';
import type Phaser from 'phaser';
import { events } from '../core/events';
import { copy } from '../core/copy';
import { BOARDS, SIGNS, boardText, signSize, signText } from '../core/signs';
import { SHOP_RANGE } from '../core/interaction';

/** Measured adapter coordinates; the delivery's 1000x700 diagram is never used for collision. */
export const DISTRICT_PATH = NEIGHBORHOOD_PATH;
export { buildingBlocked as districtBlocked } from '../core/worldTerrain';
export function districtReserved(x:number,y:number):boolean {return roadDistance(x,y)<80||districtBlocked(x,y)||Math.hypot(x-CAFE_BENCH.x,y-CAFE_BENCH.y)<90;}
export function drawNeighborhood(scene:Phaser.Scene,canInteract:(point:{x:number;y:number},range?:number)=>boolean,readState:()=>AppState):()=>void {
  const interact=(name:'shop'|'cafe'|'school'|'work')=>{
    const p=LANDMARKS[name];
    const r=BUILDING_AREAS[name];const zone=scene.add.zone((r.left+r.right)/2,(r.top+p.y)/2,r.right-r.left,p.y-r.top).setDepth(p.y).setInteractive({useHandCursor:true});
    zone.on('pointerdown',()=>{if(canInteract(p,SHOP_RANGE)){if(name==='shop')events.emit('hud-action',{id:'shop'});else events.emit('world-interact',{id:name});}});
  };
  (['shop','cafe','school','work'] as const).forEach(interact);
  for(const s of SIGNS){
    const {width,height}=signSize(s),text=signText(s.to);
    scene.add.image(s.x,s.y,s.up?'wood_wayfinder_up':'wood_wayfinder').setOrigin(.5,1).setDisplaySize(width,height).setFlipX(!!s.left).setDepth(s.y);
    // 글자는 화살표 판 가운데. 위 방향 푯말은 판이 세로라 더 위에 있다.
    scene.add.text(s.x+(s.up?0:s.left?5:-5),s.y-(s.up?70:46),text,{fontFamily:'sans-serif',fontSize:'12px',fontStyle:'bold',color:'#594327'}).setOrigin(.5).setDepth(s.y+1);
  }
  // 건물 이름 간판: 건물 위에 얹는다. 새싹이는 건물 안으로 못 들어가므로 간판을 가리지 않는다.
  for(const board of BOARDS){
    const label=scene.add.text(board.x,board.y,boardText(board.to),{fontFamily:"'Apple SD Gothic Neo','Noto Sans KR',sans-serif",fontSize:'28px',fontStyle:'bold',color:'#4a2f1a'}).setOrigin(.5).setResolution(2).setDepth(6);
    if(!board.framed)continue;
    const w=label.width+36,h=label.height+16;
    scene.add.graphics().setDepth(5).fillStyle(0xf6e3b4,1).fillRoundedRect(board.x-w/2,board.y-h/2,w,h,12).lineStyle(5,0x6b4a2c,1).strokeRoundedRect(board.x-w/2,board.y-h/2,w,h,12);
  }
  const bench=scene.add.image(CAFE_BENCH.x,CAFE_BENCH.y,'decor_bench').setOrigin(.5,1).setDepth(CAFE_BENCH.y).setInteractive({useHandCursor:true});
  bench.on('pointerdown',()=>{if(canInteract(CAFE_BENCH))events.emit('seat-change',{id:'cafe-bench'});});
  // Board artwork is baked into the background; only story markings are overlaid.
  const slot=scene.add.graphics().setPosition(LANDMARKS.board.x-347,LANDMARKS.board.y-535).setDepth(LANDMARKS.board.y+51);
  const boardLabel=scene.add.text(LANDMARKS.board.x,LANDMARKS.board.y-45,'',{fontFamily:'sans-serif',fontSize:'12px',color:'#3e5233',stroke:'#fff4d5',strokeThickness:3}).setOrigin(.5).setDepth(LANDMARKS.board.y+51);
  scene.add.zone(LANDMARKS.board.x,LANDMARKS.board.y,90,80).setDepth(LANDMARKS.board.y+55).setInteractive({useHandCursor:true}).on('pointerdown',()=>{if(canInteract(LANDMARKS.board))events.emit('world-interact',{id:'board'});});
  return ()=>{
    const state=readState(),p=state.garden.narrative;slot.clear();boardLabel.setText('');
    slot.lineStyle(2,0x7b9160,.8);slot.beginPath();slot.moveTo(320,532);slot.lineTo(333,519);slot.lineTo(345,530);slot.lineTo(365,515);slot.strokePath();
    if(p?.facts.includes('slotSeen')){slot.lineStyle(3,0x694f36);slot.lineBetween(318,545,375,545);}
    if(p?.decision==='together'){slot.fillStyle(0x7b9a64);slot.fillRect(322,518,12,18);slot.fillStyle(0xb58b55);slot.fillRect(340,518,12,18);slot.fillStyle(0x6b98a1);slot.fillRect(358,518,12,18);boardLabel.setText(copy.map.togetherMaps);}
    if(p?.decision==='own'){boardLabel.setText((p.mapName===undefined?state.garden.name:p.mapName)||copy.map.ownMap);p.marks?.slice(0,3).forEach((_,index)=>{slot.fillStyle(0x64834e);slot.fillCircle(328+index*17,528,4);});}
  };

}
