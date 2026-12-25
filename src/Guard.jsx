import {Component} from 'react'
// One broken picture must never take the whole table down. The part that failed is simply built again.
export default class Guard extends Component{
 state={down:false,round:0};fails=[]
 static getDerivedStateFromError(){return {down:true}}
 componentDidCatch(error){
  console.error(error)
  const now=Date.now();this.fails=[...this.fails.filter(t=>now-t<20000),now]
  if(this.fails.length<4)this.timer=setTimeout(()=>this.setState(s=>({down:false,round:s.round+1})),this.fails.length*150)
 }
 componentWillUnmount(){clearTimeout(this.timer)}
 render(){
  if(!this.state.down)return <div key={this.state.round} style={{display:'contents'}}>{this.props.children}</div>
  if(this.fails.length<3||this.props.quiet)return null
  return <main className="welcome"><button className="primary" onClick={()=>location.reload()}>Reload</button></main>
 }
}
