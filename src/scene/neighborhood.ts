import { buildingBlocked as districtBlocked } from '../core/worldTerrain';
import { NEIGHBORHOOD_PATH, LANDMARKS, BUILDING_AREAS, CAFE_BENCH, roadDistance } from '../core/worldGeometry';
import type { AppState } from '../core/types';
import type Phaser from 'phaser';
import { events } from '../core/events';
import { copy } from '../core/copy';
import { BOARDS, NAME_POST, SIGNS, SIGN_SIZE, boardText, signText } from '../core/signs';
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
    scene.add.image(s.x,s.y,'wood_wayfinder').setOrigin(.5,1).setDisplaySize(SIGN_SIZE.width,SIGN_SIZE.height).setFlipX(!!s.left).setDepth(s.y);
    scene.add.text(s.x+(s.left?5:-5),s.y-46,signText(s.to),{fontFamily:'sans-serif',fontSize:'12px',fontStyle:'bold',color:'#594327'}).setOrigin(.5).setDepth(s.y+1);
  }
  // 건물 이름표: 문 옆에 세운 팻말 그림 위에 이름을 얹는다. 새싹이가 앞뒤로 지나가면 높이(y)에 맞게 가려진다.
  // 크게 그린 그림을 줄여 보여서 부드럽게(LINEAR=0) 샘플링한다. 이 파일은 map.ts를 거쳐 테스트에도 읽혀 Phaser 값을 가져오지 않는다.
  scene.textures.get('name_signpost').setFilter(0 as Phaser.Textures.FilterMode);
  for(const board of BOARDS){
    const style={fontFamily:"'Apple SD Gothic Neo','Noto Sans KR',sans-serif",fontSize:board.post?'18px':'28px',fontStyle:'bold',color:'#4a2f1a'};
    if(!board.post){scene.add.text(board.x,board.y,boardText(board.to),style).setOrigin(.5).setResolution(2).setDepth(6);continue;}
    scene.add.image(board.x,board.y,'name_signpost').setOrigin(.5,1).setDisplaySize(NAME_POST.width,NAME_POST.height).setDepth(board.y);
    scene.add.text(board.x,board.y-NAME_POST.textFromBottom,boardText(board.to),style).setOrigin(.5).setResolution(2).setDepth(board.y+1);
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
