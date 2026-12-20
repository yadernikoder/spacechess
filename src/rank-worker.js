import {createRanker} from '../analyze.js'
const ranker=createRanker()
ranker.onmessage=({data})=>self.postMessage(data)
self.onmessage=({data})=>ranker.postMessage(data)
