import { supabase } from "../../../supabase.js";

const form=document.querySelector("#turinex-request-form");
const feedback=document.querySelector("#turinex-request-feedback");
const submit=form?.querySelector('[type="submit"]');
const dateField=form?.querySelector('[name="requested_date"]');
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
