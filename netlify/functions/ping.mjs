// קריאה יומית קטנה, כדי שמסד הנתונים החינמי לא יושהה בתקופות שקטות
export default async()=>{await fetch('https://neiduktpxmfgmpzfrleo.supabase.co/rest/v1/settings?select=id',{headers:{apikey:'sb_publishable_L4R8ethT7Ak75CbCCz3QAw_SzAw0J8S'}})};
export const config={schedule:'@daily'};
