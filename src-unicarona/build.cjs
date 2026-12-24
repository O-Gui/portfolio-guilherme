const fs=require('fs')
const out='../unicarona'
require('esbuild').buildSync({
 entryPoints:['demo.jsx'],bundle:true,alias:{'react-native':'react-native-web','@expo/vector-icons':'./components/ions.jsx'},
 outfile:out+'/app.js',define:{'process.env.NODE_ENV':'"production"',global:"globalThis",__DEV__:'false'},minify:true,legalComments:'external'
})


