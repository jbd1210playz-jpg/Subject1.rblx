import{g as G}from"./substrateHostSurface-BKcanh6m.js";import{dr as Y,aS as V,a_ as fe,aK as le,dS as he}from"./bootstrap-Bwdj-GgN.js";import"./index-BO1ttFsW.js";const me="SB-F26",B="singleLayerWater",M="uSbWater",ge=3,K=Object.freeze([0,1,2]),z=1e-4,j=.95,R=1,y=1.333,w=2,L=5e-4,Z=10,P=0,v=1,J=255,Q=J-v,ee=Math.log(Z/L),te=127.5,_=255,re=Object.freeze([.05,.25,.5,1,2,4,8,16]),ne=Object.freeze([1,.7,.35,.1]),pe=.5;function l(e,t,r){return Math.min(r,Math.max(t,e))}function c(e,t){const r=Number(e);return Number.isFinite(r)?r:t}function I(e,t){return Array.isArray(e)?Object.freeze(K.map(r=>c(e[r],t))):Object.freeze([t,t,t])}function X(e){return Object.freeze(I(e,0).map(t=>Math.max(0,t)))}function C(e){return e.reduce((t,r)=>Math.max(t,r),0)}function E(e){return Object.freeze({absorptionPerMeter:X(e?.absorptionPerMeter),scatteringPerMeter:X(e?.scatteringPerMeter),phaseAnisotropy:l(c(e?.phaseAnisotropy,0),-j,j),surfaceRoughness:l(c(e?.surfaceRoughness,.03),0,1),indexOfRefraction:l(c(e?.indexOfRefraction,y),R,w)})}const b=Object.freeze({clearOcean:E({absorptionPerMeter:[.3,.06,.018],scatteringPerMeter:[.005,.007,.012],phaseAnisotropy:.85,surfaceRoughness:.05}),tropicalShallow:E({absorptionPerMeter:[.35,.09,.04],scatteringPerMeter:[.05,.08,.12],phaseAnisotropy:.8,surfaceRoughness:.06}),murkyLake:E({absorptionPerMeter:[1.2,.9,1.4],scatteringPerMeter:[.9,.8,.6],phaseAnisotropy:.7,surfaceRoughness:.15}),swimmingPool:E({absorptionPerMeter:[.25,.045,.012],scatteringPerMeter:[.02,.025,.03],phaseAnisotropy:.6,surfaceRoughness:.02})});function x(){return Object.keys(b).sort()}function Se(e){return b[e]??null}function T(e){return e.absorptionPerMeter.map((t,r)=>t+e.scatteringPerMeter[r])}function F(e){const t=T(e);return e.scatteringPerMeter.map((r,n)=>t[n]>0?r/t[n]:0)}function ae(e){return F(e).reduce((r,n)=>r+n,0)/ge}function oe(e){const t=ae(e);return C(F(e).map(r=>Math.abs(r-t)))}function A(e,t){const r=Math.max(0,c(t,0));return e.map(n=>Math.exp(-Math.max(0,n)*r))}function D(e){const t=Math.max(0,c(e?.depthMeters,0)),r=l(c(e?.cosThetaView,1),z,1),n=Math.max(R,c(e?.indexOfRefraction,y)),s=Math.sqrt(Math.max(0,1-r*r))/n,o=Math.sqrt(Math.max(z,1-s*s));return t/o}function se(e){const t=(e-R)/(e+R);return t*t}function Re(e,t){const n=1-l(c(e,1),0,1),a=n*n*n*n*n;return t+(1-t)*a}function be(e){const t=e?.medium??b.tropicalShallow,r=l(c(e?.cosThetaView,1),0,1),n=D({depthMeters:e?.depthMeters,cosThetaView:r,indexOfRefraction:t.indexOfRefraction}),a=A(T(t),n),s=F(t),o=I(e?.reflectedRadiance,0),d=I(e?.refractedRadiance,0),i=I(e?.scatterSourceRadiance,0),f=Re(r,se(t.indexOfRefraction)),m=a.map((h,p)=>h*d[p]),u=a.map((h,p)=>s[p]*(1-h)*i[p]),g=m.map((h,p)=>f*o[p]+(1-f)*(h+u[p]));return{pathLengthMeters:n,surfaceReflectance:f,transmittance:a,scatteringAlbedo:s,absorbedRadiance:m,inScatteredRadiance:u,outgoingRadiance:g}}function H(e){const t=c(e,0);if(0>=t)return P;const r=l(t,L,Z),n=Math.log(r/L)/ee;return v+Math.round(n*Q)}function k(e){const t=Math.round(l(c(e,0),P,J));if(t===P)return 0;const r=(t-v)/Q;return L*Math.exp(r*ee)}function Me(e){return Math.round(l(c(e,0),0,1)*_)}function _e(e){return l(c(e,0),0,_)/_}function Ee(e){return Math.round((l(c(e,0),-1,1)+1)*te)}function Te(e){return l(c(e,0),0,_)/te-1}function Ae(e){const t=(l(c(e,y),R,w)-R)/(w-R);return Math.round(t*_)}function Ie(e){const t=l(c(e,0),0,_)/_;return R+t*(w-R)}function Oe(e){return{absorption:e.absorptionPerMeter.map(t=>H(t)),scattering:e.scatteringPerMeter.map(t=>H(t)),phaseG:Ee(e.phaseAnisotropy),roughness:Me(e.surfaceRoughness),ior:Ae(e.indexOfRefraction)}}function we(e){return E({absorptionPerMeter:e.absorption.map(t=>k(t)),scatteringPerMeter:e.scattering.map(t=>k(t)),phaseAnisotropy:Te(e.phaseG),surfaceRoughness:_e(e.roughness),indexOfRefraction:Ie(e.ior)})}function ie(){return fe(B)}function Le(e){const t=e?.medium??b.tropicalShallow,r=D({depthMeters:e?.depthMeters,cosThetaView:e?.cosThetaView,indexOfRefraction:t.indexOfRefraction}),n=A(T(t),r);return[n[0],n[1],n[2],ae(t)]}function Ce(e){const t=e?.medium??b.tropicalShallow,r=e?.depthsMeters??re,n=e?.viewCosines??ne,a=T(t),s=T(we(Oe(t))),o=[];for(const i of r)for(const f of n){const m=D({depthMeters:i,cosThetaView:f,indexOfRefraction:t.indexOfRefraction}),u=A(a,m),g=A(s,m);for(const h of K){const p=Math.abs(g[h]-u[h]);o.push({depthMeters:i,cosThetaView:f,channel:h,pathLengthMeters:m,referenceTransmittance:u[h],encodedTransmittance:g[h],absoluteDeviation:p,relativeDeviation:u[h]>0?p/u[h]:0})}}const d=o.filter(i=>i.referenceTransmittance>=pe);return{sampleCount:o.length,worstAbsoluteDeviation:C(o.map(i=>i.absoluteDeviation)),worstBrightBandRelativeDeviation:C(d.map(i=>i.relativeDeviation)),brightBandSampleCount:d.length,samples:o}}function Ne(e){const t=x().map(o=>b[o]),r=re,n=ne,a=[1,1,1];let s=0;for(const o of t)for(const d of r)for(const i of n){const f=be({medium:o,depthMeters:d,cosThetaView:i,reflectedRadiance:a,refractedRadiance:a,scatterSourceRadiance:a});s=Math.max(s,C(f.outgoingRadiance))}return{worstOutgoingRadiance:s,createsEnergy:s>1+1e-6}}function ye(e){return Object.entries(e??le).filter(([,r])=>r===me).map(([r])=>"SB-F26 nao pode possuir passe do grafo: "+r)}function ce(e){const r=(e?.gates??Y).maxWaterAbsorptionDeviation,n=x(),a=[];let s=0,o=0,d=0;for(const m of n){const u=b[m],g=Ce({medium:u});s=Math.max(s,g.worstAbsoluteDeviation),o=Math.max(o,g.worstBrightBandRelativeDeviation),d=Math.max(d,oe(u)),g.worstAbsoluteDeviation>r&&a.push("absorcao de "+m+" desvia "+g.worstAbsoluteDeviation.toFixed(5)+" de Beer-Lambert, acima do portao "+r),g.worstBrightBandRelativeDeviation>r&&a.push("absorcao de "+m+" desvia "+g.worstBrightBandRelativeDeviation.toFixed(5)+" em termos relativos na faixa clara, acima do portao "+r)}const i=Ne();i.createsEnergy&&a.push("a camada de agua cria energia: saida "+i.worstOutgoingRadiance.toFixed(5));const f=ie();return f===null?a.push("layout de closure ausente para "+B):f>V&&a.push("closure de agua com "+f+" B, acima do teto "+V),a.push(...ye(e?.passOwners)),{ok:a.length===0,absorptionGate:r,presetCount:n.length,worstAbsorptionDeviation:s,worstBrightBandRelativeDeviation:o,worstScatteringAlbedoPackingResidue:d,worstOutgoingRadiance:i.worstOutgoingRadiance,closureBytes:f,registersGraphPass:!1,problems:a}}const De=6;function We(e){return Number(e).toFixed(De)}const W="SB_WATER_SURFACE_F0",Pe=`uniform vec4 ${M};

const float ${W} = ${We(se(y))};

struct SbSingleLayerWater {
	vec3 transmittance;
	float scatteringAlbedo;
};

SbSingleLayerWater sbReadSingleLayerWater() {
	SbSingleLayerWater water;
	water.transmittance = clamp(${M}.rgb, 0.0, 1.0);
	water.scatteringAlbedo = clamp(${M}.a, 0.0, 1.0);
	return water;
}

bool sbSingleLayerWaterIsActive(SbSingleLayerWater water) {
	return any(lessThan(water.transmittance, vec3(1.0))) || water.scatteringAlbedo > 0.0;
}

float sbSingleLayerWaterFresnel(float cosThetaView) {
	float oneMinusCosine = clamp(1.0 - cosThetaView, 0.0, 1.0);
	float squaredCosine = oneMinusCosine * oneMinusCosine;
	float grazingCurve = squaredCosine * squaredCosine * oneMinusCosine;
	return ${W} + (1.0 - ${W}) * grazingCurve;
}

vec3 sbComposeSingleLayerWater(
	SbSingleLayerWater water,
	vec3 reflectedRadiance,
	vec3 refractedRadiance,
	vec3 scatterSourceRadiance,
	float cosThetaView
) {
	float surfaceReflectance = sbSingleLayerWaterFresnel(cosThetaView);
	vec3 absorbedRadiance = water.transmittance * refractedRadiance;
	vec3 inScatteredRadiance = water.scatteringAlbedo * (vec3(1.0) - water.transmittance) * scatterSourceRadiance;
	return mix(absorbedRadiance + inScatteredRadiance, reflectedRadiance, surfaceReflectance);
}`,Be=`{
	SbSingleLayerWater sbWaterLayer = sbReadSingleLayerWater();
	if (sbSingleLayerWaterIsActive(sbWaterLayer)) {
		vec3 sbWaterReflectedRadiance = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
		vec3 sbWaterRefractedRadiance = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
		vec3 sbWaterScatterSourceRadiance = reflectedLight.indirectDiffuse;
		float sbWaterCosThetaView = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
		vec3 sbWaterOutgoingRadiance = sbComposeSingleLayerWater(
			sbWaterLayer,
			sbWaterReflectedRadiance,
			sbWaterRefractedRadiance,
			sbWaterScatterSourceRadiance,
			sbWaterCosThetaView
		);
		reflectedLight.directDiffuse = vec3(0.0);
		reflectedLight.directSpecular = vec3(0.0);
		reflectedLight.indirectSpecular = vec3(0.0);
		reflectedLight.indirectDiffuse = sbWaterOutgoingRadiance;
	}
}`,S="SB-F26",O=Object.freeze({id:"SubstrateSingleLayerWater",owner:S,description:"agua de camada unica: absorcao Beer-Lambert por profundidade, scattering simples e Fresnel sobre a reflexao ja calculada",defaultsByTier:Object.freeze({fraco:!1,medio:!0,forte:!0})}),ue=Object.freeze(["standard","physical"]),ve=Object.freeze({id:"sbF26SingleLayerWaterDeclarations",anchor:"lightsPhysicalPars",subSlot:0}),xe=Object.freeze({id:"sbF26SingleLayerWaterComposition",anchor:"lightsFragmentEnd",subSlot:1}),N="tropicalShallow",Fe=1.2,de=1,$=0;function Ue(e){if(typeof e=="string"){const t=Se(e);if(t)return{id:e,medium:t}}return e&&typeof e=="object"?{id:"custom",medium:E(e)}:{id:N,medium:b[N]}}function U(e){return Le({medium:e.medium,depthMeters:e.depthMeters,cosThetaView:de})}function Ge(e,t){return function(){const n=U(t);return e?.setUniform?.(M,n),n}}function q(e,t,r){const n=he(S,t.subSlot);if(n===null)return{id:t.id,anchor:t.anchor,order:null,accepted:!1,reason:"sub slot fora da banda de ordem do contrato"};const a=e?.registerPatch?.({id:t.id,owner:S,anchor:t.anchor,order:n,flagId:O.id,materialPaths:ue,code:r,uniforms:{[M]:M}});return{id:t.id,anchor:t.anchor,order:n,accepted:a?.accepted===!0,reason:a?.reason??null}}function Ve(e,t,r){return{presets(){return x()},medium(){return{id:e.mediumId,...e.medium}},depth(){return e.depthMeters},uniform(){return U(e)},setMedium(n){const a=Ue(n);return e.mediumId=a.id,e.medium=a.medium,t()},setDepth(n){return e.depthMeters=Math.max(0,Number(n)||0),t()},transmittance(n){const a=D({depthMeters:n??e.depthMeters,cosThetaView:de,indexOfRefraction:e.medium.indexOfRefraction});return A(T(e.medium),a)},certify(){return ce({gates:r})}}}function ze(e){return typeof window>"u"||!G()?!1:(G().water=e,!0)}function ke(e={}){const{flags:t,patch:r,telemetry:n}=e,a=e?.contract?.SB_GATES??Y,s={mediumId:N,medium:b[N],depthMeters:Fe};try{const o=ce({gates:a});t?.registerFlag?.(O),r?.registerUniform?.(M,{owner:S,value:U(s)});const d=[q(r,ve,Pe),q(r,xe,Be)],i=ie();n?.closureBytes?.(S,i),n?.textureUnit?.(S,$);const f=[...o.problems,...d.filter(u=>!u.accepted).map(u=>"patch recusado: "+u.id+" ("+u.reason+")")];for(const u of f)n?.error?.(S,u);const m=ze(Ve(s,Ge(r,s),a));return{summary:{phaseId:S,flagId:O.id,installed:!0,mediumId:s.mediumId,depthMeters:s.depthMeters,closureKind:B,closureBytes:i,textureUnits:$,registersGraphPass:!1,registersFrameStage:!1,materialPaths:ue,patches:d,absorptionGate:o.absorptionGate,worstAbsorptionDeviation:o.worstAbsorptionDeviation,worstBrightBandRelativeDeviation:o.worstBrightBandRelativeDeviation,scatteringAlbedoPackingResidue:oe(s.medium),consolePublished:m,problems:f}}}catch(o){const d="falha ao instalar: "+(o?.message??String(o));return n?.error?.(S,d),{summary:{phaseId:S,flagId:O.id,installed:!1,registersGraphPass:!1,registersFrameStage:!1,problems:[d]}}}}export{S as PHASE_ID,ke as installPhase};
