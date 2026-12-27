import{g as ae}from"./substrateHostSurface-BKcanh6m.js";import{n as w,e as E,a as N,d as C}from"./substrateEngineDriver-Ba4atTlF.js";import{b5 as ce,b4 as re,dr as ue}from"./bootstrap-Bwdj-GgN.js";import{S as p,g as le,h as v,a as M}from"./sbSlabReferenceIntegratorCore-DIqhAEAF.js";import{b as A}from"./sbFurnaceTestCore-BRlx891q.js";import"./index-BO1ttFsW.js";const H="secondRoughness",G="secondRoughnessWeight",de="lobeWeight",I=1,he=0;function ge(e,s,o){const n=I-o;return[e[0]*n+s[0]*o,e[1]*n+s[1]*o,e[2]*n+s[2]*o]}function fe(e,s){return[e[0]+s[0],e[1]+s[1],e[2]+s[2]]}function L(e){const s=re(e),o=s[G],n=w(s),t=w({...s,roughness:s[H]});return{baseSlab:n,secondSlab:t,baseRoughness:n.roughness,secondRoughness:t.roughness,secondWeight:o,baseWeight:I-o,isActive:o>he}}function W(e){const s=e.normalizedLobes??L(e.slab),o=e.viewDirection,n=e.lightDirection,t=E({normalizedSlab:s.baseSlab,viewDirection:o,lightDirection:n});if(!s.isActive)return t;const i=E({normalizedSlab:s.secondSlab,viewDirection:o,lightDirection:n}),c=ge(t.specular,i.specular,s.secondWeight);return{diffuse:t.diffuse,specular:c,total:fe(t.diffuse,c)}}function $(e){return[e.secondRoughness,e.secondWeight]}function be(e){return{baseRoughness:e.baseRoughness,secondRoughness:e.secondRoughness,secondWeight:e.secondWeight,baseWeight:e.baseWeight,isActive:e.isActive,uniformValue:$(e),weightPlanAlias:de}}function me(e){const s=e??[],o=[];for(const n of[H,G]){s.length>0&&!s.includes(n)&&o.push(`o contrato nao reserva o parametro ${n}`);const t=ce(n);if(t===null){o.push(`a SB-F4 nao descreve o parametro ${n}`);continue}t.closureField===null&&o.push(`${n} nao ocupa byte no registro de closure`),t.maximum!==I&&o.push(`${n} deveria terminar em 1, e termina em ${t.maximum}`)}return o}const Y=512,J=4096,Se=.05,y=1e-9,F=1e-9,j=[.35,.6,.85],Le=[{baseRoughness:.1,secondRoughness:.35,secondWeight:.25},{baseRoughness:.3,secondRoughness:.7,secondWeight:.5},{baseRoughness:.45,secondRoughness:.9,secondWeight:.75},{baseRoughness:.2,secondRoughness:.6,secondWeight:1}],Ee=[{baseRoughness:.5,secondRoughness:.8,secondWeight:.25},{baseRoughness:.6,secondRoughness:.9,secondWeight:.5},{baseRoughness:.65,secondRoughness:.95,secondWeight:1}],X=[{albedo:[.72,.72,.74],f0:[.04,.04,.04],f90:1},{albedo:[0,0,0],f0:[.95,.93,.88],f90:1}],_e=[.05,.2,.4,.7,1],k=[.15,.5,.95],Z=[.25,.8],pe=[0,2.2],Re=1e-6,De=2*Math.PI,_=1,q=0;function B(e){return(e[0]+e[1]+e[2])/3}function K(e,s){return Math.abs(e-s)/Math.max(Math.abs(s),Se)}function ve(e){return{...A(e.baseRoughness),secondRoughness:e.secondRoughness,secondRoughnessWeight:e.secondWeight}}function R(e){const{normalizedLobes:s,cosThetaView:o,samples:n}=e,t=N(o);let i=0;for(const c of n){const u=c.u;if(Re>=u)continue;const r=C(u,2*Math.PI*c.v),l=W({normalizedLobes:s,viewDirection:t,lightDirection:r});i+=B(l.specular)*u*De}return i/n.length}function D(e,s){return L(ve({...e,secondWeight:s}))}function Q(e){const s=e.case,o=e.cosThetaView,n=e.sampleCount??Y,t=e.seed??p,i=le({sampleCount:n,seed:v(t,12)}),c=i.samples,u=s.secondWeight,r=R({normalizedLobes:D(s,u),cosThetaView:o,samples:c}),l=R({normalizedLobes:D(s,q),cosThetaView:o,samples:c}),a=R({normalizedLobes:D(s,_),cosThetaView:o,samples:c}),d=l*(_-u)+a*u,f=Math.min(l,a),b=Math.max(l,a);return{cosThetaView:o,baseRoughness:s.baseRoughness,secondRoughness:s.secondRoughness,secondWeight:u,sampleCount:i.sampleCount,seed:t,mixtureEnergy:r,baseLobeEnergy:l,secondLobeEnergy:a,expectedEnergy:d,linearityDeviation:K(r,d),isWithinLobeRange:r+F>=f&&b+F>=r}}function Ae(e){const s=e.case,o=e.cosThetaView,n=e.sampleCount??J,t=e.seed??p,i=Q({case:s,cosThetaView:o,sampleCount:n,seed:t}),c=M({slab:A(s.baseRoughness),cosThetaView:o,sampleCount:n,seed:v(t,21)}),u=M({slab:A(s.secondRoughness),cosThetaView:o,sampleCount:n,seed:v(t,22)}),r=B(c.specular)*(_-s.secondWeight)+B(u.specular)*s.secondWeight;return{...i,importanceEnergy:r,energyDeviation:K(i.mixtureEnergy,r)}}function ee(e){const s=X,o=_e,n=k,t=Z,i=pe,c=[];let u=0;for(const r of s)for(const l of o){const a={...r,roughness:l},d=L({...a,secondRoughness:.9,secondRoughnessWeight:q});for(const f of n){const b=N(f);for(const S of t)for(const h of i){const U=C(S,h),T=E({slab:a,viewDirection:b,lightDirection:U}),P=W({normalizedLobes:d,viewDirection:b,lightDirection:U});u+=1,JSON.stringify(P)!==JSON.stringify(T)&&c.push(`rugosidade ${l}, vista ${f}, luz ${S}: ${JSON.stringify(P)} != ${JSON.stringify(T)}`)}}}return{comparisonCount:u,differences:c,isIdentical:c.length===0}}function se(e){const n=k,t=Z,i={...X[1],roughness:.2},c=L({...i,secondRoughness:.7,secondRoughnessWeight:_}),u={...i,roughness:.7},r=[];let l=0;for(const a of n){const d=N(a);for(const f of t){const b=C(f,0),S=E({slab:u,viewDirection:d,lightDirection:b}),h=W({normalizedLobes:c,viewDirection:d,lightDirection:b});l+=1,JSON.stringify(h.specular)!==JSON.stringify(S.specular)&&r.push(`vista ${a}, luz ${f}: ${JSON.stringify(h.specular)} != ${JSON.stringify(S.specular)}`)}}return{comparisonCount:l,differences:r,isIdentical:r.length===0}}function oe(e,s,o){const n=[];for(const t of e)for(const i of s)n.push(o(t,i));return n}function ne(e){const s=e?.sampleCount??Y,o=e?.seed??p,n=e?.cases??Le,t=e?.viewCosines??j,i=[],c=ee();c.isIdentical||i.push(`peso zero mudou o lobo base em ${c.differences.length} pares`);const u=se();u.isIdentical||i.push(`peso cheio nao reproduziu o lobo largo em ${u.differences.length} pares`);const r=oe(n,t,(a,d)=>Q({case:a,cosThetaView:d,sampleCount:s,seed:o}));for(const a of r)a.linearityDeviation>y&&i.push(`mistura nao linear em rugosidade ${a.baseRoughness}/${a.secondRoughness}, peso ${a.secondWeight}: desvio ${a.linearityDeviation}`),a.isWithinLobeRange||i.push(`mistura fora da faixa dos dois lobos em rugosidade ${a.baseRoughness}/${a.secondRoughness}: ${a.mixtureEnergy}`);const l=r.map(a=>a.linearityDeviation);return{ok:i.length===0,problems:i,sampleCount:s,seed:o,zeroWeightParity:c,fullWeightParity:u,measurements:r,worstLinearityDeviation:Math.max(...l),linearityTolerance:y}}function ye(e){const s=e?.sampleCount??J,o=e?.seed??p,t=(e?.gates??ue).maxDualLobeEnergyDeviation,i=e?.cases??Ee,c=e?.viewCosines??j,u=oe(i,c,(a,d)=>Ae({case:a,cosThetaView:d,sampleCount:s,seed:o})),r=[];for(const a of u)a.energyDeviation>t&&r.push(`energia fora do portao em rugosidade ${a.baseRoughness}/${a.secondRoughness}, peso ${a.secondWeight}, vista ${a.cosThetaView}: desvio ${a.energyDeviation} acima de ${t}`),a.linearityDeviation>y&&r.push(`mistura nao linear em rugosidade ${a.baseRoughness}/${a.secondRoughness}: desvio ${a.linearityDeviation}`);const l=u.map(a=>a.energyDeviation);return{ok:r.length===0,problems:r,gate:t,sampleCount:s,seed:o,measurements:u,worstEnergyDeviation:Math.max(...l)}}const m="uSbSecondLobe",V=Object.freeze({functions:"lightsPhysicalPars",indirect:"lightsFragmentEnd"}),te=`
                                               
uniform vec2 uSbSecondLobe;

const float SB_SECOND_LOBE_MINIMUM_ROUGHNESS = 0.001;

                                                                              
vec2 sbEnvironmentBrdfFit( const in float roughness, const in float dotNV ) {
	const vec4 lowFit = vec4( -1.0, -0.0275, -0.572, 0.022 );
	const vec4 highFit = vec4( 1.0, 0.0425, 1.04, -0.04 );
	vec4 fit = roughness * lowFit + highFit;
	float scaledBias = min( fit.x * fit.x, exp2( -9.28 * dotNV ) ) * fit.x + fit.y;
	return vec2( -1.04, 1.04 ) * scaledBias + fit.zw;
}

                                    
vec3 sbEnvironmentSpecularLobe( const in vec3 f0, const in float f90, const in float roughness, const in float dotNV ) {
	vec2 fit = sbEnvironmentBrdfFit( roughness, dotNV );
	return f0 * fit.x + f90 * fit.y;
}

                                                                          
                                                                          
float sbSecondLobeWeight() {
	return clamp( uSbSecondLobe.y, 0.0, 1.0 );
}

float sbSecondLobeRoughness() {
	return clamp( uSbSecondLobe.x, SB_SECOND_LOBE_MINIMUM_ROUGHNESS, 1.0 );
}

                                                                               
                                                                            
                                                      
vec3 sbSecondSpecularLobeIndirectDelta( const in vec3 baseRadiance, const in vec3 secondRadiance, const in vec3 normal, const in vec3 viewDirection, const in vec3 f0, const in float f90, const in float baseRoughness ) {
	float weight = sbSecondLobeWeight();
	if ( 0.0 >= weight ) return vec3( 0.0 );
	float dotNV = clamp( dot( normal, viewDirection ), 0.0, 1.0 );
	vec3 baseLobe = sbEnvironmentSpecularLobe( f0, f90, baseRoughness, dotNV );
	vec3 secondLobe = sbEnvironmentSpecularLobe( f0, f90, sbSecondLobeRoughness(), dotNV );
	return weight * ( secondRadiance * secondLobe - baseRadiance * baseLobe );
}
`,ie=`
                                                          
                                                                    
{
	float sbSecondLobeWeightValue = sbSecondLobeWeight();
	if ( sbSecondLobeWeightValue > 0.0 ) {
		float sbSecondLobeRoughnessValue = sbSecondLobeRoughness();
		vec3 sbSecondLobeRadiance = radiance;
		#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
			sbSecondLobeRadiance = getIBLRadiance( geometryViewDir, geometryNormal, sbSecondLobeRoughnessValue );
		#endif
		reflectedLight.indirectSpecular += sbSecondSpecularLobeIndirectDelta(
			radiance,
			sbSecondLobeRadiance,
			geometryNormal,
			geometryViewDir,
			material.specularColor,
			material.specularF90,
			material.roughness
		);
	}
}
`,g="SB-F12",O=Object.freeze({id:"SubstrateDualSpecularLobe",owner:g,description:"segundo lobo especular: mistura convexa de dois GGX (haziness)",defaultsByTier:Object.freeze({fraco:!1,medio:!0,forte:!0})}),Be=Object.freeze(["standard","physical","terreno","skinned"]),Oe=Object.freeze(["poolPhong"]),Ne=512,z=0,x=0;function Ce(e){return[{id:"sbF12DualSpecularLobeFunctions",anchor:V.functions,order:e,code:te},{id:"sbF12DualSpecularLobeIndirect",anchor:V.indirect,order:e,code:ie}]}function Ie(e,s,o){const n=[];for(const t of Ce(s)){const i=e?.registerPatch?.({...t,owner:g,flagId:O.id,materialPaths:[...Be],uniforms:{[m]:m}});if(i?.accepted===!0){n.push(t.id);continue}o.push(`patch ${t.id} recusado: ${i?.reason??"harness sem registerPatch"}`)}return n}function We(e,s){let o=L({});function n(){const i=be(o);return{uniformName:m,uniformValue:i.uniformValue,secondRoughness:i.secondRoughness,secondWeight:i.secondWeight,baseWeight:i.baseWeight,isActive:i.isActive,baseRoughnessSource:"material.roughness"}}function t(i,c){return o=L({secondRoughness:i,secondRoughnessWeight:c}),e?.setUniform?.(m,$(o)),n()}return{read:n,set:t,off:()=>t(o.secondRoughness,0),certify:i=>ne({sampleCount:i}),energy:i=>ye({sampleCount:i,gates:s}),zeroWeightParity:()=>ee(),fullWeightParity:()=>se(),glsl:()=>({declarations:te,indirect:ie})}}function $e(e){if(typeof window>"u")return!1;const s=ae();return s?(s.dualSpecularLobe=e,!0):!1}function Ve(e){const s=[],o=e?.contract??null,n=e?.patch??null,t=e?.telemetry??null,i=o?.SB_GATES;try{e?.flags?.registerFlag?.(O)}catch(h){s.push(`flag nao registrada: ${h?.message??h}`)}for(const h of me(o?.SB_SLAB_PARAMETER_NAMES))s.push(h);const c=o?.SB_UNIFORM_NAMES?.[m]??null;c===null?s.push(`o contrato nao reserva o uniform ${m}`):c.owner!==g&&s.push(`o uniform ${m} pertence a ${c.owner}`);const u=L({}),r=n?.registerUniform?.(m,{owner:g,value:$(u)});r&&r.owner!==g&&s.push(`o uniform ${m} ja estava registrado por ${r.owner}`);const l=o?.patchOrderFor?.(g)??null;let a=[];typeof l=="number"?a=Ie(n,l,s):s.push(`o contrato nao deu ordem de patch para ${g}`);let d=null;try{d=ne({sampleCount:Ne,gates:i});for(const h of d.problems)s.push(h)}catch(h){s.push(`certificacao da mistura falhou: ${h?.message??h}`)}t?.closureBytes?.(g,x),t?.textureUnit?.(g,z);for(const h of s)t?.error?.(g,h);const f=$e(We(n,i)),b=s.length===0?`${g} segundo lobo especular no ar`:`${g} segundo lobo especular com ${s.length} problema(s)`,S=[`patches aceitos ${a.length}/2`,`ordem ${l??"ausente"} (contrato)`,`peso 0 identico em ${d?.zeroWeightParity?.comparisonCount??0} pares`,`peso 1 identico em ${d?.fullWeightParity?.comparisonCount??0} pares`,`linearidade pior caso ${d?.worstLinearityDeviation??"nao medida"}`,`${x} B de closure, ${z} unidade de textura`];return{summary:`${b} (${S.join(", ")})`,phaseId:g,flagId:O.id,patchOrder:l,acceptedPatchIds:a,refusedMaterialPaths:[...Oe],certification:d,consolePublished:f,problems:s}}export{g as PHASE_ID,Ve as installPhase};
