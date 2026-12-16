import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clonedDay,initialSettings,nextRange,rangeText,sameHours,validRange} from '../src/dashboard/model';
import {POST} from '../app/api/creator/route';

test('reference schedule starts with six active days and one unavailable day',()=>{
 const {days}=initialSettings();
 assert.equal(days.filter(d=>d.active).length,6);
 assert.equal(days[6].active,false);
 assert.deepEqual(days[0].ranges,[[600,780],[900,1080]]);
 assert.equal(rangeText(days[0].ranges[0]),'10:00 AM – 1:00 PM');
});
test('time range checks overlaps and the configured break',()=>{
 const day=initialSettings().days[0];
 assert.equal(validRange([1080,1140],day.ranges,15),false);
 assert.equal(validRange([1110,1200],day.ranges,15),true);
 assert.equal(validRange([1100,1050],day.ranges,0),false);
 assert.deepEqual(nextRange(day.ranges,15),[1140,1260]);
});
test('copy wakes a closed day and does not share mutable ranges',()=>{
 const {days}=initialSettings();
 const copy=clonedDay(days[1]);
 assert.equal(copy.active,true);
 assert.equal(sameHours(copy,days[1]),true);
 copy.ranges[0][0]=30;
 assert.equal(days[1].ranges[0][0],600);
});
test('creator action endpoint accepts only mock action and no extra data',async()=>{
 const post=(input:unknown)=>POST(new Request('http://localhost/api/creator',{method:'POST',body:JSON.stringify(input)}));
 assert.equal((await post({demo:true,action:'save-settings'})).status,200);
 assert.equal((await post({demo:true,action:'accept',email:'sample@example.com'})).status,400);
});
