import assert from 'node:assert/strict';
import {cleanupIds} from './cleanup.js';
const base = {url:'https://example.org/#one',windowId:1};
const rows = [{...base,id:1,active:true},{...base,id:2,lastAccessed:10},
  {...base,id:3,pinned:true},{...base,id:4,url:'https://example.org/#two'},
  {...base,id:5,windowId:2},{...base,id:6,audible:true}];
assert.deepEqual(cleanupIds(rows,'duplicates'),[2]);
assert.deepEqual(cleanupIds(rows,'old',900000000),[2]);
assert.deepEqual(cleanupIds(rows,'unknown'),[]);
