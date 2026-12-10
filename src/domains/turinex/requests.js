import { supabase } from "/Addiba/src/core/supabase-client.js";

const form=document.querySelector("#turinex-request-form");
const feedback=document.querySelector("#turinex-request-feedback");
const submit=form?.querySelector('[type="submit"]');
const dateField=form?.querySelector('[name="requested_date"]');
const serviceField=form?.querySelector('[name="service_type"]');
const requestedService=new URLSearchParams(window.location.search).get("service_type");
const allowedServices=new Set(["transport_personnes","location_vehicule","livraison_colis","transport_marchandises","logistique","mobilite_intelligente","partenariat"]);
if(serviceField&&allowedServices.has(requestedService))serviceField.value=requestedService;
const requestTypeField=form?.querySelector('[name="request_type"]');
if(requestTypeField&&requestedService==="partenariat")requestTypeField.value="partenariat";
else if(requestTypeField&&requestedService)requestTypeField.value="devis";
function updateServiceFields(){
 const type=serviceField?.value||"";
 const visible={passengers:type==="transport_personnes",vehicle:["transport_personnes","location_vehicule","transport_marchandises"].includes(type),parcel:type==="livraison_colis",cargo:["transport_marchandises","logistique"].includes(type)};
 for(const [key,show] of Object.entries(visible)){
  const field=form?.querySelector('[data-service-field="'+key+'"]');
  if(field){field.hidden=!show;const input=field.querySelector("input");if(!show&&input)input.value="";}
 }
}
serviceField?.addEventListener("change",updateServiceFields);
form?.addEventListener("reset",()=>setTimeout(updateServiceFields,0));
updateServiceFields();
if(dateField){const now=new Date();dateField.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");}

function show(text,type="error"){
 if(!feedback)return;
 feedback.textContent=text;
 feedback.className="form-feedback show "+type;
}
form?.addEventListener("submit",async event=>{
 event.preventDefault();
 if(!form.reportValidity())return;
 submit.disabled=true;
 show("Enregistrement de votre demande…","success");
 try{
  const values=Object.fromEntries(new FormData(form).entries());
  const requiredByService={
   transport_personnes:["origin","destination","requested_date","passengers"],
   location_vehicule:["requested_date","vehicle_type"],
   livraison_colis:["origin","destination","requested_date","parcel_description"],
   transport_marchandises:["origin","destination","requested_date","cargo_description"],
   logistique:["organization"],
   partenariat:["organization","phone"]
  };
  const labels={origin:"lieu de départ",destination:"destination",requested_date:"date souhaitée",passengers:"nombre de passagers",vehicle_type:"type de véhicule",parcel_description:"description du colis",cargo_description:"description des marchandises",organization:"nom de l’entreprise ou de l’organisation",phone:"téléphone"};
  const missing=(requiredByService[values.service_type]||[]).filter(key=>!String(values[key]||"").trim());
  if(missing.length){show("Pour ce service, veuillez renseigner : "+missing.map(key=>labels[key]).join(", ")+".");return;}
  const {data:auth}=await supabase.auth.getUser();
  const passengers=values.passengers?Number(values.passengers):null;
  const payload={
   brand:"TURINEX",
   service_type:String(values.service_type||"").slice(0,80),
   request_type:String(values.request_type||"information").slice(0,50),
   full_name:String(values.full_name||"").trim(),
   email:String(values.email||"").trim().toLowerCase(),
   phone:String(values.phone||"").trim()||null,
   organization:String(values.organization||"").trim()||null,
   urgency:["faible","normale","haute"].includes(values.urgency)?values.urgency:"normale",
   country:String(values.country||"").trim(),
   city:String(values.city||"").trim()||null,
   origin:String(values.origin||"").trim()||null,
   destination:String(values.destination||"").trim()||null,
   requested_date:values.requested_date||null,
   passengers,
   vehicle_type:String(values.vehicle_type||"").trim()||null,
   parcel_description:String(values.parcel_description||"").trim()||null,
   cargo_description:String(values.cargo_description||"").trim()||null,
   description:String(values.description||"").trim(),
   created_by:auth.user?.id||null
  };
  const {data,error}=await supabase.from("addiba_service_requests").insert(payload).select("reference").single();
  if(error)throw error;
  form.reset();
  const country=form.querySelector('[name="country"]');if(country)country.value="Burkina Faso";
  show("Votre demande TURINEX a été enregistrée. Référence : "+data.reference+". Il ne s'agit pas d'une réservation confirmée ; un membre de l'équipe devra vérifier la disponibilité et vous contacter.","success");
 }catch(error){
  console.error("TURINEX request:",error);
  show("Impossible d'enregistrer votre demande. Vérifiez votre connexion et réessayez plus tard.");
 }finally{submit.disabled=false}
});
