import{g as h}from"./substrateHostSurface-BKcanh6m.js";import{O as A,P as S,Q as M,R as P,T as m,U as R,V as H,W as c,X as p,Y as g,Z as u,_ as N,$ as b,a0 as D,a1 as v}from"./substrateEngineDriver-Ba4atTlF.js";import"./bootstrap-Bwdj-GgN.js";import"./index-BO1ttFsW.js";function f(n){return n!==0&&.001>Math.abs(n)?n.toExponential(1):n.toFixed(4)}const U="uniform vec4 uSbThinTranslucency;",O=`
const float SB_THIN_EXTINCTION_PER_MILLIMETER = ${f(A)};
const float SB_THIN_PHASE_ASYMMETRY = ${f(S)};
const float SB_THIN_MINIMUM_CHANNEL_TRANSMITTANCE = ${f(M)};
const float SB_THIN_MINIMUM_PHASE_DENOMINATOR = 1.0e-4;

                                                                              
vec3 sbThinTransmittance( const in vec4 packedThinTranslucency ) {
	float opticalDepth = max( packedThinTranslucency.a, 0.0 ) * SB_THIN_EXTINCTION_PER_MILLIMETER;
	if ( 0.0 >= opticalDepth ) return vec3( 0.0 );
	vec3 transmittanceColor = clamp( packedThinTranslucency.rgb, SB_THIN_MINIMUM_CHANNEL_TRANSMITTANCE, 1.0 );
	float interaction = 1.0 - exp( - opticalDepth );
	vec3 survival = pow( transmittanceColor, vec3( opticalDepth ) );
	return interaction * survival;
}

                                                                  
vec3 sbThinTransmittanceWithinEnergyBudget( const in vec4 packedThinTranslucency, const in vec3 albedo ) {
	vec3 energyHeadroom = max( vec3( 1.0 ) - albedo, vec3( 0.0 ) );
	return min( sbThinTransmittance( packedThinTranslucency ), energyHeadroom );
}

                                                                          
float sbThinScatteringPhase( const in float scatteringCosine ) {
	float squaredAsymmetry = SB_THIN_PHASE_ASYMMETRY * SB_THIN_PHASE_ASYMMETRY;
	float denominator = 1.0 + squaredAsymmetry - 2.0 * SB_THIN_PHASE_ASYMMETRY * scatteringCosine;
	return ( 1.0 - squaredAsymmetry ) / ( 4.0 * PI * pow( max( denominator, SB_THIN_MINIMUM_PHASE_DENOMINATOR ), 1.5 ) );
}

                                                                          
                                                                           
vec3 sbThinTransmissionFromLight( const in vec3 transmittance, const in vec3 surfaceNormal, const in vec3 viewDirection, const in IncidentLight incidentLight ) {
	float backlitCosine = max( - dot( surfaceNormal, incidentLight.direction ), 0.0 );
	if ( 0.0 >= backlitCosine ) return vec3( 0.0 );
	float phase = sbThinScatteringPhase( dot( - incidentLight.direction, viewDirection ) );
	return incidentLight.color * ( backlitCosine * phase ) * transmittance;
}

                                                                              
                                                         
vec3 sbThinTransmissionFromEnvironment( const in vec3 transmittance, const in vec3 backsideIrradiance ) {
	return backsideIrradiance * RECIPROCAL_PI * transmittance;
}
`,$=`
#if defined( STANDARD )
	{
		vec3 sbThinTransmittanceValue = sbThinTransmittanceWithinEnergyBudget( uSbThinTranslucency, material.diffuseColor );
		if ( any( greaterThan( sbThinTransmittanceValue, vec3( 0.0 ) ) ) ) {
			IncidentLight sbThinIncidentLight;
			#if ( NUM_DIR_LIGHTS > 0 )
				for ( int sbThinDirectionalIndex = 0; sbThinDirectionalIndex < NUM_DIR_LIGHTS; sbThinDirectionalIndex ++ ) {
					getDirectionalLightInfo( directionalLights[ sbThinDirectionalIndex ], sbThinIncidentLight );
					if ( sbThinIncidentLight.visible ) {
						reflectedLight.directDiffuse += sbThinTransmissionFromLight( sbThinTransmittanceValue, geometryNormal, geometryViewDir, sbThinIncidentLight );
					}
				}
			#endif
			#if ( NUM_POINT_LIGHTS > 0 )
				for ( int sbThinPointIndex = 0; sbThinPointIndex < NUM_POINT_LIGHTS; sbThinPointIndex ++ ) {
					getPointLightInfo( pointLights[ sbThinPointIndex ], geometryPosition, sbThinIncidentLight );
					if ( sbThinIncidentLight.visible ) {
						reflectedLight.directDiffuse += sbThinTransmissionFromLight( sbThinTransmittanceValue, geometryNormal, geometryViewDir, sbThinIncidentLight );
					}
				}
			#endif
			#if ( NUM_SPOT_LIGHTS > 0 )
				for ( int sbThinSpotIndex = 0; sbThinSpotIndex < NUM_SPOT_LIGHTS; sbThinSpotIndex ++ ) {
					getSpotLightInfo( spotLights[ sbThinSpotIndex ], geometryPosition, sbThinIncidentLight );
					if ( sbThinIncidentLight.visible ) {
						reflectedLight.directDiffuse += sbThinTransmissionFromLight( sbThinTransmittanceValue, geometryNormal, geometryViewDir, sbThinIncidentLight );
					}
				}
			#endif
			#ifdef USE_ENVMAP
				reflectedLight.indirectDiffuse += sbThinTransmissionFromEnvironment( sbThinTransmittanceValue, getIBLIrradiance( - geometryNormal ) );
			#endif
		}
	}
#endif
`,d=Object.freeze({uniformDeclaration:U,helperFunctions:O,lightingAccumulation:$}),o="SB-F22",I=Object.freeze({id:"SubstrateThinTranslucency",owner:o,description:"transmissao fina por tras: folha, papel, tecido e petala",defaultsByTier:Object.freeze({fraco:!1,medio:!0,forte:!0})}),T="uSbThinTranslucency",B=Object.freeze(["standard","physical","terreno","skinned"]),C=0,F=0,_=Object.freeze({id:"sbThinTranslucencyFunctions",anchor:"lightsPhysicalPars",subSlot:0}),E=Object.freeze({id:"sbThinTranslucencyLighting",anchor:"lightsFragmentEnd",subSlot:1});function k(n){const i=n?.bench?.THREE??null;return i!==null?i:typeof window>"u"?null:h()?.internals?.THREE??null}function x(n,i){const e=n?.contract?.patchOrderFor;if(typeof e=="function")return e(o,i);const t=n?.contract?.SB_PATCH_ORDER?.[o];return t===void 0?null:t+i}function Y(n,i){const e=n?.patch?.checkAnchor;if(i===null||typeof e!="function")return null;const t=[_,E].map(r=>({anchor:r.anchor,report:e(i,r.anchor)})).find(r=>!r.report?.present);return t===void 0?null:t}function w(n,i){const e=n.id===_.id;return{id:n.id,owner:o,anchor:n.anchor,order:i,flagId:I.id,materialPaths:B.slice(),uniforms:{[T]:T},declarations:e?d.uniformDeclaration:"",code:e?d.helperFunctions:d.lightingAccumulation}}function G(n){const i=n?.patch?.registerPatch;if(typeof i!="function")return{accepted:[],refusal:"contexto sem harness de patch"};const e=[];for(const t of[_,E]){const r=x(n,t.subSlot);if(r===null)return{accepted:e,refusal:`o contrato nao reserva ordem para ${o} no sub-slot ${t.subSlot}`};const a=i(w(t,r));if(!a?.accepted)return{accepted:e,refusal:`${t.id} recusado: ${a?.reason??"motivo nao informado"}`};e.push({id:t.id,anchor:t.anchor,order:r})}return{accepted:e,refusal:null}}function j(n,i){return{profiles:()=>v(),current:()=>i.profileId,measure:e=>m(e??i.profileId),describe:()=>D(),packed:()=>b(u(i.profileId)),profile(e){const t=u(e);return t===null?{error:`perfil desconhecido: ${e}`,known:N()}:(i.profileId=e,n?.patch?.setUniform?.(T,b(t)),m(e))},apply(e){const t=n?.materialRuntime;if(typeof t?.setMaterialData!="function")return{ok:!1,reason:"runtime de material indisponivel"};const r=typeof e=="string"?{profileId:e}:e;if(typeof r?.profileId=="string"&&u(r.profileId)===null)return{ok:!1,reason:`perfil desconhecido: ${r.profileId}`,known:N()};const a=g({[c]:r},u);if(!a.active)return{ok:!1,reason:"espessura zero nao autora translucidez: use clear() para voltar ao opaco"};const s=t.setMaterialData(c,r);return s.ok?{...s,packed:a.packed,source:a.source}:s},clear(){const e=n?.materialRuntime;return typeof e?.setMaterialData!="function"?{ok:!1,reason:"runtime de material indisponivel"}:e.setMaterialData(c,null)},current(){const e=n?.materialRuntime,t=typeof e?.readMaterialData=="function"?e.readMaterialData(c):void 0;return g({[c]:t},u)},hosts(){const e=n?.materialRuntime;return typeof e?.thinTranslucencyHosts=="function"?e.thinTranslucencyHosts():[]},perSlotUniform:()=>p}}function z(n){return typeof window>"u"||!h()?!1:(h().thinTranslucency=n,!0)}function V(n,i,e){const t=n.transmittance.map(s=>s.toFixed(3)).join("/"),r=n.frontToBack.ratio===null?"sem resposta":`${n.frontToBack.ratio.toFixed(2)}x`,a=[`${n.label} ${n.thicknessMillimeters} mm`,`profundidade optica ${n.opticalDepth.toFixed(2)}`,`transmitancia ${t} (luminancia ${n.transmittanceLuminance.toFixed(3)})`,`frente/tras ${r} a 45 graus`,`energia ${n.energy.maximumChannel.toFixed(3)} contra transmitancia ${n.energy.transmittanceMaximum.toFixed(3)}`,n.energy.withinBudget?"sem energia criada":"PORTAO DE ENERGIA ABERTO",`assimetria do shader ${S}`,i.accepted.map(s=>`${s.anchor}@${s.order}`).join(" + ")];return i.refusal!==null&&a.push(`RECUSA: ${i.refusal}`),a.push(`uniform global nasce opaco; por closure via ${p} (coats excluidos), autoria por material em userData.${c}`),e&&a.push("__sbLab.thinTranslucency publicado"),`${o} translucidez fina instalada (${a.join(", ")})`}function Z(n={}){try{const{flags:i,telemetry:e}=n,t=P,r=m(t),a=R();i?.registerFlag?.(I),n?.patch?.registerUniform?.(T,{owner:o,value:[...H]});const s=Y(n,k(n)),l=s===null?G(n):{accepted:[],refusal:`ancora indisponivel: ${s.anchor} (${s.report?.reason??"ausente"})`};e?.textureUnit?.(o,C),e?.closureBytes?.(o,F),a.forEach(L=>e?.error?.(o,L)),l.refusal!==null&&e?.error?.(o,l.refusal);const y=z(j(n,{profileId:t}));return{summary:V(r,l,y),flagId:I.id,uniformName:T,perSlotUniformName:p,materialDataKey:c,patches:l.accepted,refusal:l.refusal,measurement:r,problems:a}}catch(i){const e=i?.message??String(i);return n?.telemetry?.error?.(o,`falha ao instalar: ${e}`),{summary:`${o} nao instalou: ${e}`}}}export{o as PHASE_ID,I as THIN_TRANSLUCENCY_FLAG,T as THIN_TRANSLUCENCY_UNIFORM_NAME,Z as installPhase};
