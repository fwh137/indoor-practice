// Common DOM references, local cache and practice state.
const $=id=>document.getElementById(id), cv=$('canvas'),ctx=cv.getContext('2d'), PREFIX='indoor12600-v1:', memory={};
let year=114,form='A',num=1,page=0,doc=null,tool='pen',finger=false,active=null,redo=[],lastTimer=0;
