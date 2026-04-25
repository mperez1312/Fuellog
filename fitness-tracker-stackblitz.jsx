import React, { useState, useRef, useEffect } from "react";

const fonts = `@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@300;400;500&display=swap');`;
const C = {
  bg:"#0a0a0a",card:"#111111",card2:"#161616",border:"#1e1e1e",
  accent:"#c8f53b",text:"#f0f0f0",muted:"#555",
  protein:"#4ade80",carbs:"#60a5fa",fat:"#f97316",calories:"#c8f53b",
  danger:"#ef4444",purple:"#a78bfa",water:"#38bdf8",orange:"#f97316",
  teal:"#2dd4bf",coach:"#818cf8",
};

// ── FOOD SERVING UNITS (all convert to/from grams internally) ──────────────
const SERVING_UNITS = {
  g:   { label:"g",    toG: v=>+v,           fromG: v=>Math.round(v*10)/10 },
  oz:  { label:"oz",   toG: v=>+v*28.3495,   fromG: v=>Math.round(v/28.3495*10)/10 },
  lb:  { label:"lb",   toG: v=>+v*453.592,   fromG: v=>Math.round(v/453.592*100)/100 },
  ml:  { label:"ml",   toG: v=>+v,           fromG: v=>Math.round(v*10)/10 },
  cup: { label:"cup",  toG: v=>+v*240,        fromG: v=>Math.round(v/240*100)/100 },
  tbsp:{ label:"tbsp", toG: v=>+v*15,         fromG: v=>Math.round(v/15*10)/10 },
  tsp: { label:"tsp",  toG: v=>+v*5,          fromG: v=>Math.round(v/5*10)/10 },
};

// ── WEIGHT UNITS for lifting ──────────────────────────────────────────────
const LIFT_UNITS = { kg:"kg", lbs:"lbs" };
const liftToKg  = (v,u) => u==="lbs" ? Math.round(+v/2.20462*10)/10 : +v;
const liftFromKg= (v,u) => u==="lbs" ? Math.round(+v*2.20462*10)/10 : Math.round(+v*10)/10;

// ── BODY MEASURE UNITS ────────────────────────────────────────────────────
const MEASURE_UNITS = { cm:"cm", in:"in" };
const mToIn  = v => Math.round(+v/2.54*10)/10;
const mToCm  = v => Math.round(+v*2.54*10)/10;

// ── FOOD DB ────────────────────────────────────────────────────────────────
const FOOD_DB = [
  {id:"f001",name:"Chicken Breast (grilled)",cat:"Poultry",serving:100,cal:165,pro:31,carb:0,fat:3.6},
  {id:"f002",name:"Chicken Thigh (grilled)",cat:"Poultry",serving:100,cal:209,pro:26,carb:0,fat:11},
  {id:"f003",name:"Salmon (baked)",cat:"Fish",serving:100,cal:208,pro:20,carb:0,fat:13},
  {id:"f004",name:"Tuna (canned in water)",cat:"Fish",serving:100,cal:116,pro:26,carb:0,fat:1},
  {id:"f005",name:"Shrimp (cooked)",cat:"Seafood",serving:100,cal:99,pro:24,carb:0.2,fat:0.3},
  {id:"f006",name:"Beef Mince (lean)",cat:"Beef",serving:100,cal:174,pro:21,carb:0,fat:10},
  {id:"f007",name:"Sirloin Steak",cat:"Beef",serving:100,cal:207,pro:26,carb:0,fat:11},
  {id:"f008",name:"Bacon (grilled)",cat:"Pork",serving:100,cal:541,pro:37,carb:1.4,fat:42},
  {id:"f009",name:"Egg (whole)",cat:"Eggs",serving:50,cal:72,pro:6,carb:0.4,fat:5},
  {id:"f010",name:"Egg White",cat:"Eggs",serving:33,cal:17,pro:3.6,carb:0.2,fat:0},
  {id:"f011",name:"Tofu (firm)",cat:"Plant Protein",serving:100,cal:76,pro:8,carb:1.9,fat:4.2},
  {id:"f012",name:"Lentils (cooked)",cat:"Legumes",serving:100,cal:116,pro:9,carb:20,fat:0.4},
  {id:"f013",name:"Black Beans",cat:"Legumes",serving:100,cal:132,pro:8.9,carb:24,fat:0.5},
  {id:"f014",name:"Greek Yogurt (0% fat)",cat:"Dairy",serving:170,cal:100,pro:17,carb:6,fat:0.7},
  {id:"f015",name:"Cottage Cheese",cat:"Dairy",serving:100,cal:72,pro:12,carb:2.7,fat:1},
  {id:"f016",name:"Whole Milk",cat:"Dairy",serving:240,cal:149,pro:8,carb:12,fat:8},
  {id:"f017",name:"Cheddar Cheese",cat:"Dairy",serving:28,cal:113,pro:7,carb:0.4,fat:9.3},
  {id:"f018",name:"White Rice (cooked)",cat:"Grains",serving:100,cal:130,pro:2.7,carb:28,fat:0.3},
  {id:"f019",name:"Brown Rice (cooked)",cat:"Grains",serving:100,cal:112,pro:2.6,carb:23,fat:0.9},
  {id:"f020",name:"Oats (dry)",cat:"Grains",serving:40,cal:148,pro:5.4,carb:27,fat:2.7},
  {id:"f021",name:"Pasta (cooked)",cat:"Grains",serving:100,cal:158,pro:5.8,carb:31,fat:0.9},
  {id:"f022",name:"Whole Wheat Bread",cat:"Grains",serving:32,cal:81,pro:4,carb:13.8,fat:1.1},
  {id:"f023",name:"Quinoa (cooked)",cat:"Grains",serving:100,cal:120,pro:4.4,carb:21,fat:1.9},
  {id:"f024",name:"Bagel (plain)",cat:"Grains",serving:98,cal:270,pro:10,carb:53,fat:1.6},
  {id:"f025",name:"Broccoli",cat:"Vegetables",serving:100,cal:34,pro:2.8,carb:7,fat:0.4},
  {id:"f026",name:"Spinach",cat:"Vegetables",serving:100,cal:23,pro:2.9,carb:3.6,fat:0.4},
  {id:"f027",name:"Sweet Potato",cat:"Vegetables",serving:100,cal:90,pro:2,carb:21,fat:0.1},
  {id:"f028",name:"Avocado",cat:"Vegetables",serving:100,cal:160,pro:2,carb:9,fat:15},
  {id:"f029",name:"Banana",cat:"Fruits",serving:100,cal:89,pro:1.1,carb:23,fat:0.3},
  {id:"f030",name:"Apple",cat:"Fruits",serving:100,cal:52,pro:0.3,carb:14,fat:0.2},
  {id:"f031",name:"Blueberries",cat:"Fruits",serving:100,cal:57,pro:0.7,carb:14,fat:0.3},
  {id:"f032",name:"Almonds",cat:"Nuts & Seeds",serving:28,cal:164,pro:6,carb:6,fat:14},
  {id:"f033",name:"Peanut Butter",cat:"Nuts & Seeds",serving:32,cal:188,pro:8,carb:7,fat:16},
  {id:"f034",name:"Chia Seeds",cat:"Nuts & Seeds",serving:28,cal:138,pro:4.7,carb:12,fat:8.7},
  {id:"f035",name:"Olive Oil",cat:"Oils",serving:14,cal:119,pro:0,carb:0,fat:13.5},
  {id:"f036",name:"Whey Protein Powder",cat:"Supplements",serving:30,cal:120,pro:24,carb:3,fat:2},
  {id:"f037",name:"Protein Bar",cat:"Supplements",serving:60,cal:210,pro:20,carb:22,fat:7},
  {id:"f038",name:"Big Mac",cat:"Fast Food",serving:210,cal:563,pro:26,carb:45,fat:33},
  {id:"f039",name:"Pepperoni Pizza (slice)",cat:"Fast Food",serving:107,cal:298,pro:12,carb:34,fat:13},
  {id:"f040",name:"Large Fries",cat:"Fast Food",serving:154,cal:490,pro:7,carb:66,fat:23},
  {id:"f041",name:"Cola (12 fl oz)",cat:"Drinks",serving:355,cal:150,pro:0,carb:39,fat:0},
  {id:"f042",name:"Orange Juice",cat:"Drinks",serving:240,cal:112,pro:1.7,carb:26,fat:0.5},
  {id:"f043",name:"Whole Milk Latte",cat:"Drinks",serving:355,cal:190,pro:12,carb:18,fat:7},
  {id:"f044",name:"Dark Chocolate (70%)",cat:"Snacks",serving:28,cal:172,pro:2,carb:13,fat:12},
  {id:"f045",name:"Potato Chips",cat:"Snacks",serving:28,cal:152,pro:2,carb:15,fat:10},
];

// ── WORKOUT PROGRAMS ──────────────────────────────────────────────────────
const PROGRAMS = {
  beginner:{
    label:"Beginner",color:"#4ade80",days:3,weeks:8,
    description:"Full body 3×/week. Build foundational strength & movement.",
    schedule:[
      {day:"Day A",exercises:[
        {name:"Squat",sets:3,reps:"8",rest:90,muscles:"Quads, Glutes, Core",videoSearch:"squat form tutorial",notes:"Keep chest up, knees over toes"},
        {name:"Bench Press",sets:3,reps:"8",rest:90,muscles:"Chest, Triceps, Shoulders",videoSearch:"bench press form beginner",notes:"Retract scapula, controlled descent"},
        {name:"Barbell Row",sets:3,reps:"8",rest:90,muscles:"Back, Biceps",videoSearch:"barbell row form tutorial",notes:"Hinge 45°, pull to lower chest"},
        {name:"Overhead Press",sets:2,reps:"10",rest:60,muscles:"Shoulders, Triceps",videoSearch:"overhead press form tutorial",notes:"Core braced, ribs down"},
        {name:"Plank",sets:3,reps:"30s",rest:30,muscles:"Core",videoSearch:"plank form tutorial",notes:"Neutral spine, breathe steadily"},
      ]},
      {day:"Day B",exercises:[
        {name:"Deadlift",sets:1,reps:"5",rest:120,muscles:"Hamstrings, Glutes, Back",videoSearch:"deadlift form tutorial beginner",notes:"Hip hinge, bar over mid-foot"},
        {name:"Lat Pulldown",sets:3,reps:"8",rest:90,muscles:"Lats, Biceps",videoSearch:"lat pulldown form tutorial",notes:"Full range, control the negative"},
        {name:"Dumbbell Lunges",sets:3,reps:"10 each",rest:60,muscles:"Quads, Glutes",videoSearch:"dumbbell lunge form tutorial",notes:"Step forward, knee doesn't pass toe"},
        {name:"Dumbbell Curl",sets:2,reps:"12",rest:45,muscles:"Biceps",videoSearch:"bicep curl form tutorial",notes:"Don't swing, squeeze at top"},
        {name:"Tricep Pushdown",sets:2,reps:"12",rest:45,muscles:"Triceps",videoSearch:"tricep pushdown form tutorial",notes:"Elbows fixed at sides"},
      ]},
    ],
  },
  intermediate:{
    label:"Intermediate",color:"#60a5fa",days:4,weeks:12,
    description:"Upper/Lower split 4×/week. Progressive overload focus.",
    schedule:[
      {day:"Upper A",exercises:[
        {name:"Bench Press",sets:4,reps:"6",rest:120,muscles:"Chest, Triceps",videoSearch:"bench press advanced form",notes:"Work to heavy top set"},
        {name:"Barbell Row",sets:4,reps:"6",rest:120,muscles:"Back, Biceps",videoSearch:"barbell row advanced",notes:""},
        {name:"Overhead Press",sets:3,reps:"8",rest:90,muscles:"Shoulders",videoSearch:"overhead press advanced",notes:""},
        {name:"Pull-Up",sets:3,reps:"8",rest:90,muscles:"Lats, Biceps",videoSearch:"pull up form tutorial",notes:"Dead hang start"},
        {name:"Face Pull",sets:3,reps:"15",rest:45,muscles:"Rear Delts",videoSearch:"face pull form tutorial",notes:"Rear delt health"},
      ]},
      {day:"Lower A",exercises:[
        {name:"Squat",sets:4,reps:"6",rest:120,muscles:"Quads, Glutes",videoSearch:"squat advanced form",notes:""},
        {name:"Romanian Deadlift",sets:3,reps:"10",rest:90,muscles:"Hamstrings",videoSearch:"romanian deadlift form",notes:"Feel hamstring stretch"},
        {name:"Leg Press",sets:3,reps:"12",rest:75,muscles:"Quads, Glutes",videoSearch:"leg press form tutorial",notes:""},
        {name:"Leg Curl",sets:3,reps:"12",rest:60,muscles:"Hamstrings",videoSearch:"leg curl form tutorial",notes:""},
        {name:"Calf Raise",sets:4,reps:"15",rest:45,muscles:"Calves",videoSearch:"calf raise form tutorial",notes:""},
      ]},
      {day:"Upper B",exercises:[
        {name:"Incline Bench",sets:4,reps:"8",rest:90,muscles:"Upper Chest",videoSearch:"incline bench press form",notes:""},
        {name:"Cable Row",sets:4,reps:"10",rest:90,muscles:"Back",videoSearch:"cable row form tutorial",notes:""},
        {name:"DB Shoulder Press",sets:3,reps:"10",rest:75,muscles:"Shoulders",videoSearch:"dumbbell shoulder press form",notes:""},
        {name:"Lat Pulldown",sets:3,reps:"10",rest:75,muscles:"Lats",videoSearch:"lat pulldown form tutorial",notes:""},
        {name:"Lateral Raise",sets:3,reps:"15",rest:45,muscles:"Side Delts",videoSearch:"lateral raise form tutorial",notes:""},
      ]},
      {day:"Lower B",exercises:[
        {name:"Deadlift",sets:4,reps:"5",rest:150,muscles:"Full Posterior Chain",videoSearch:"deadlift advanced form",notes:"Heavy compound"},
        {name:"Walking Lunges",sets:3,reps:"12 each",rest:75,muscles:"Quads, Glutes",videoSearch:"walking lunge form tutorial",notes:""},
        {name:"Leg Extension",sets:3,reps:"15",rest:60,muscles:"Quads",videoSearch:"leg extension form tutorial",notes:""},
        {name:"Hanging Leg Raise",sets:3,reps:"12",rest:45,muscles:"Core",videoSearch:"hanging leg raise form",notes:""},
      ]},
    ],
  },
  advanced:{
    label:"Advanced",color:"#f97316",days:5,weeks:16,
    description:"PPL + power + accessory. High volume, periodised.",
    schedule:[
      {day:"Push",exercises:[
        {name:"Bench Press",sets:5,reps:"5",rest:150,muscles:"Chest, Triceps",videoSearch:"bench press powerlifting form",notes:"Progressive overload"},
        {name:"Incline DB Press",sets:4,reps:"8",rest:90,muscles:"Upper Chest",videoSearch:"incline dumbbell press form",notes:""},
        {name:"Overhead Press",sets:4,reps:"6",rest:120,muscles:"Shoulders",videoSearch:"overhead press advanced form",notes:""},
        {name:"Cable Fly",sets:3,reps:"15",rest:60,muscles:"Chest",videoSearch:"cable fly form tutorial",notes:"Squeeze at peak"},
        {name:"Lateral Raise",sets:4,reps:"20",rest:30,muscles:"Side Delts",videoSearch:"lateral raise advanced",notes:"Drop set on last"},
        {name:"Tricep Dip",sets:3,reps:"12",rest:60,muscles:"Triceps",videoSearch:"tricep dip form tutorial",notes:""},
      ]},
      {day:"Pull",exercises:[
        {name:"Deadlift",sets:4,reps:"4",rest:180,muscles:"Full Posterior Chain",videoSearch:"deadlift max effort form",notes:"Max set"},
        {name:"Weighted Pull-Up",sets:4,reps:"6",rest:120,muscles:"Lats, Biceps",videoSearch:"weighted pull up form",notes:""},
        {name:"Pendlay Row",sets:4,reps:"6",rest:120,muscles:"Back",videoSearch:"pendlay row form tutorial",notes:""},
        {name:"Seated Cable Row",sets:3,reps:"12",rest:75,muscles:"Back",videoSearch:"seated cable row form",notes:""},
        {name:"Face Pull",sets:4,reps:"20",rest:45,muscles:"Rear Delts",videoSearch:"face pull form tutorial",notes:"External rotation"},
        {name:"Barbell Curl",sets:3,reps:"10",rest:60,muscles:"Biceps",videoSearch:"barbell curl form tutorial",notes:""},
      ]},
      {day:"Legs",exercises:[
        {name:"Squat",sets:5,reps:"5",rest:180,muscles:"Quads, Glutes",videoSearch:"squat powerlifting form",notes:"Heavy"},
        {name:"Romanian Deadlift",sets:4,reps:"8",rest:120,muscles:"Hamstrings",videoSearch:"romanian deadlift advanced",notes:""},
        {name:"Hack Squat",sets:3,reps:"10",rest:90,muscles:"Quads",videoSearch:"hack squat form tutorial",notes:""},
        {name:"Leg Curl",sets:4,reps:"12",rest:60,muscles:"Hamstrings",videoSearch:"lying leg curl form",notes:""},
        {name:"Calf Raise",sets:5,reps:"12",rest:45,muscles:"Calves",videoSearch:"standing calf raise form",notes:""},
      ]},
      {day:"Upper Power",exercises:[
        {name:"Close Grip Bench",sets:4,reps:"6",rest:120,muscles:"Triceps, Chest",videoSearch:"close grip bench press form",notes:""},
        {name:"Weighted Chin-Up",sets:4,reps:"6",rest:120,muscles:"Lats, Biceps",videoSearch:"weighted chin up form",notes:""},
        {name:"Arnold Press",sets:3,reps:"10",rest:90,muscles:"Shoulders",videoSearch:"arnold press form tutorial",notes:""},
        {name:"Chest Supported Row",sets:3,reps:"12",rest:75,muscles:"Back",videoSearch:"chest supported row form",notes:""},
        {name:"Reverse Fly",sets:3,reps:"15",rest:45,muscles:"Rear Delts",videoSearch:"reverse fly form tutorial",notes:""},
      ]},
      {day:"Accessory",exercises:[
        {name:"Bulgarian Split Squat",sets:3,reps:"10 each",rest:90,muscles:"Quads, Glutes",videoSearch:"bulgarian split squat form",notes:""},
        {name:"Good Morning",sets:3,reps:"12",rest:75,muscles:"Hamstrings, Lower Back",videoSearch:"good morning exercise form",notes:"Light weight"},
        {name:"Cable Woodchop",sets:3,reps:"12 each",rest:45,muscles:"Core, Obliques",videoSearch:"cable woodchop form tutorial",notes:""},
        {name:"Farmer's Walk",sets:3,reps:"30m",rest:60,muscles:"Full Body, Grip",videoSearch:"farmer's walk form tutorial",notes:""},
      ]},
    ],
  },
};

const WORKOUT_TYPES = ["Strength","Cardio","HIIT","Mobility","Bodyweight","Yoga","CrossFit","Sport","Custom"];

const MEASURE_FIELDS = [
  {key:"waist",label:"Waist"},{key:"chest",label:"Chest"},{key:"hips",label:"Hips"},
  {key:"leftArm",label:"L Arm"},{key:"rightArm",label:"R Arm"},
  {key:"leftThigh",label:"L Thigh"},{key:"rightThigh",label:"R Thigh"},
  {key:"shoulders",label:"Shoulders"},{key:"neck",label:"Neck"},
];

const EXERCISE_TIPS = {
  "Squat":"Keep chest up, knees tracking over toes, sit back into hips. Aim for depth to parallel or below.",
  "Bench Press":"Retract scapula, keep feet flat, slight arch. Bar path slightly diagonal — not straight down.",
  "Deadlift":"Hinge at hips, bar over mid-foot, neutral spine. Drive the floor away — don't just pull.",
  "Pull-Up":"Start from a dead hang, lead with your chest not your chin. Full extension at the bottom.",
  "Barbell Row":"Hinge to ~45°, pull to lower chest/upper abs. Control the negative on the way down.",
  "Overhead Press":"Brace core, ribs down, press in a slight arc around your face. No lower back hyperextension.",
  "Romanian Deadlift":"Soft knees, hinge until you feel hamstring tension, keep bar close to your legs throughout.",
  "Squat (Front)":"Keep elbows high to maintain an upright torso. More quad-dominant than a back squat.",
};

// ── SEED DATA ──────────────────────────────────────────────────────────────
const seedMeals = [
  {id:1,name:"Morning Oats",photo:null,calories:380,protein:14,carbs:62,fat:8,time:"07:30",slot:0},
  {id:2,name:"Grilled Chicken",photo:null,calories:420,protein:52,carbs:0,fat:9,time:"12:45",slot:2},
];
const seedWeight = [
  {id:1,weight:92.4,date:"2025-10-01",photo:null,note:"Starting point"},
  {id:2,weight:90.5,date:"2025-10-15",photo:null,note:"Feeling stronger"},
  {id:3,weight:89.1,date:"2025-11-01",photo:null,note:"Hit a new low!"},
  {id:4,weight:87.7,date:"2025-12-01",photo:null,note:""},
  {id:5,weight:86.2,date:"2026-01-01",photo:null,note:"New year!"},
  {id:6,weight:85.5,date:"2026-04-01",photo:null,note:"Steady progress"},
];
const seedGoals = {
  startWeight:92.4,targetWeight:82.0,targetDate:"2026-08-01",
  calories:2200,protein:160,carbs:220,fat:75,
  unit:"kg",waterGoal:2500,waterUnit:"ml",
  measureUnit:"in", liftUnit:"lbs",
};

// ── COACH QUESTIONNAIRE TEMPLATES ─────────────────────────────────────────
const QUESTIONNAIRE_TEMPLATES = {
  intake: {
    label:"New Client Intake",
    questions:[
      {id:"q1",text:"What is your primary fitness goal?",type:"single",options:["Lose fat","Build muscle","Improve endurance","General health","Sport performance"]},
      {id:"q2",text:"How many days per week can you train?",type:"single",options:["1-2 days","3-4 days","5-6 days","Every day"]},
      {id:"q3",text:"What equipment do you have access to?",type:"multi",options:["Full gym","Dumbbells only","Resistance bands","Bodyweight only","Home gym"]},
      {id:"q4",text:"Do you have any injuries or limitations?",type:"text",placeholder:"Describe any injuries, pain, or physical limitations"},
      {id:"q5",text:"Current weight and height?",type:"text",placeholder:"e.g. 180 lbs, 5'10\""},
      {id:"q6",text:"Any dietary restrictions or preferences?",type:"multi",options:["None","Vegetarian","Vegan","Gluten-free","Dairy-free","Keto","Halal","Kosher"]},
      {id:"q7",text:"How would you rate your current fitness level?",type:"single",options:["Complete beginner","Some experience","Intermediate","Advanced","Competitive athlete"]},
      {id:"q8",text:"What has stopped you from reaching your goals before?",type:"text",placeholder:"Be honest — this helps us help you"},
    ],
  },
  checkIn: {
    label:"Weekly Check-In",
    questions:[
      {id:"c1",text:"How many workouts did you complete this week?",type:"single",options:["0","1","2","3","4","5+"]},
      {id:"c2",text:"How was your nutrition this week?",type:"single",options:["On track every day","Mostly on track","Hit and miss","Struggled"]},
      {id:"c3",text:"How was your sleep this week?",type:"single",options:["7-9 hrs most nights","5-7 hrs","Less than 5 hrs","Inconsistent"]},
      {id:"c4",text:"Current weight this week?",type:"text",placeholder:"Enter your current weight"},
      {id:"c5",text:"Energy levels this week (1-10)?",type:"single",options:["1-3 (Very low)","4-5 (Low)","6-7 (Moderate)","8-9 (High)","10 (Excellent)"]},
      {id:"c6",text:"Any soreness, pain or concerns?",type:"text",placeholder:"Any physical issues this week?"},
      {id:"c7",text:"Biggest win this week?",type:"text",placeholder:"What went well?"},
      {id:"c8",text:"What do you want to focus on next week?",type:"text",placeholder:"Your goal for the coming week"},
    ],
  },
  nutrition: {
    label:"Nutrition Assessment",
    questions:[
      {id:"n1",text:"How many meals do you typically eat per day?",type:"single",options:["1-2","3","4-5","6+","Intermittent fasting"]},
      {id:"n2",text:"Do you currently track your food intake?",type:"single",options:["Yes, every day","Sometimes","Rarely","Never"]},
      {id:"n3",text:"How much water do you drink daily?",type:"single",options:["Less than 1L","1-2L","2-3L","3L+"]},
      {id:"n4",text:"Do you take any supplements?",type:"multi",options:["None","Protein powder","Creatine","Pre-workout","Multivitamin","Omega-3","Vitamin D","Other"]},
      {id:"n5",text:"How often do you eat out or get takeout?",type:"single",options:["Rarely","1-2x/week","3-4x/week","Daily"]},
      {id:"n6",text:"Describe a typical day of eating?",type:"text",placeholder:"Breakfast, lunch, dinner, snacks..."},
    ],
  },
};

// ── UTILS ──────────────────────────────────────────────────────────────────
const r2 = n => Math.round((+n||0)*100)/100;
const r1 = n => Math.round((+n||0)*10)/10;
const toDispW = (kg,u) => u==="lbs" ? r1(kg*2.20462) : r1(kg);
const toKgW   = (v,u)  => u==="lbs" ? r1(v/2.20462)  : r1(+v);

const WATER_UNITS = {
  ml:   {lbl:"ml",   toMl:v=>+v,          fromMl:v=>Math.round(+v)},
  oz:   {lbl:"fl oz",toMl:v=>+v*29.5735,  fromMl:v=>r1(+v/29.5735)},
  cups: {lbl:"cups", toMl:v=>+v*236.588,  fromMl:v=>r1(+v/236.588)},
  L:    {lbl:"L",    toMl:v=>+v*1000,     fromMl:v=>r2(+v/1000)},
};

function useLocalStorage(key,def){
  const[v,setV]=useState(()=>{try{const s=localStorage.getItem(key);return s!==null?JSON.parse(s):def;}catch{return def;}});
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(v));}catch{}},[key,v]);
  return[v,setV];
}

function useDebounce(v,d){
  const[dv,setDv]=useState(v);
  useEffect(()=>{const t=setTimeout(()=>setDv(v),d);return()=>clearTimeout(t);},[v,d]);
  return dv;
}

function searchFoods(q){
  const s=q.toLowerCase().trim();
  if(!s)return[];
  return FOOD_DB.map(f=>{
    const n=f.name.toLowerCase(),c=f.cat.toLowerCase();
    let sc=0;
    if(n===s)sc=100;else if(n.startsWith(s))sc=80;else if(n.includes(s))sc=60;else if(c.includes(s))sc=30;
    else{const ws=s.split(" "),m=ws.filter(w=>n.includes(w)||c.includes(w)).length;sc=m>0?(m/ws.length)*50:0;}
    return{...f,score:sc};
  }).filter(f=>f.score>0).sort((a,b)=>b.score-a.score).slice(0,12);
}

// Smart coach response engine
// ── BUILT-IN RECIPES ──────────────────────────────────────────────────────
const RECIPES = [
  {id:"r001",name:"High Protein Oatmeal",category:"Breakfast",time:10,servings:1,calories:420,protein:32,carbs:52,fat:8,
   ingredients:["1 cup oats (dry)","1 scoop whey protein","1 banana","1 tbsp peanut butter","1 cup water"],
   steps:["Cook oats with water for 3-4 min","Stir in protein powder off heat","Top with sliced banana and peanut butter"],
   tags:["muscle gain","high protein","quick"]},
  {id:"r002",name:"Chicken & Rice Bowl",category:"Lunch",time:25,servings:1,calories:520,protein:48,carbs:58,fat:9,
   ingredients:["170g chicken breast","100g white rice (dry)","1 cup broccoli","1 tsp olive oil","Salt, garlic, paprika"],
   steps:["Cook rice per package","Season and grill chicken 6-7 min per side","Steam broccoli 4 min","Combine, drizzle olive oil"],
   tags:["meal prep","lean","muscle gain"]},
  {id:"r003",name:"Salmon & Sweet Potato",category:"Dinner",time:30,servings:1,calories:560,protein:42,carbs:45,fat:16,
   ingredients:["150g salmon fillet","1 medium sweet potato","1 cup spinach","1 tsp olive oil","Lemon, herbs"],
   steps:["Bake sweet potato 25 min at 400°F","Season salmon, pan-sear 4 min each side","Wilt spinach in same pan","Plate and squeeze lemon"],
   tags:["fat loss","omega-3","clean eating"]},
  {id:"r004",name:"Greek Yogurt Parfait",category:"Snack",time:5,servings:1,calories:280,protein:24,carbs:32,fat:4,
   ingredients:["170g Greek yogurt (0% fat)","½ cup blueberries","¼ cup oats","1 tsp honey"],
   steps:["Layer yogurt in bowl","Top with blueberries and oats","Drizzle honey"],
   tags:["quick","high protein","snack"]},
  {id:"r005",name:"Egg White Scramble",category:"Breakfast",time:8,servings:1,calories:220,protein:28,carbs:8,fat:6,
   ingredients:["6 egg whites","1 whole egg","½ cup spinach","¼ cup bell pepper","Salt, pepper"],
   steps:["Whisk eggs in bowl","Heat pan over medium, spray with oil","Add vegetables, cook 2 min","Add eggs, scramble until set"],
   tags:["fat loss","low carb","quick"]},
  {id:"r006",name:"Protein Smoothie",category:"Snack",time:3,servings:1,calories:380,protein:35,carbs:42,fat:6,
   ingredients:["1 scoop whey protein","1 banana","1 cup milk","½ cup blueberries","Ice cubes"],
   steps:["Add all ingredients to blender","Blend 30-45 seconds until smooth","Serve immediately"],
   tags:["quick","post-workout","muscle gain"]},
  {id:"r007",name:"Turkey Lettuce Wraps",category:"Lunch",time:15,servings:2,calories:310,protein:36,carbs:12,fat:12,
   ingredients:["250g ground turkey","8 butter lettuce leaves","½ cup diced tomato","¼ cup diced onion","Garlic, cumin, chili powder"],
   steps:["Brown turkey with onion and garlic","Season with cumin and chili","Spoon into lettuce leaves","Top with tomato"],
   tags:["fat loss","low carb","meal prep"]},
  {id:"r008",name:"Overnight Oats",category:"Breakfast",time:5,servings:1,calories:440,protein:22,carbs:64,fat:10,
   ingredients:["¾ cup oats","1 cup milk","1 scoop protein powder","1 tbsp chia seeds","Berries to top"],
   steps:["Combine oats, milk, protein, chia in jar","Stir well, refrigerate overnight","Top with berries before eating"],
   tags:["meal prep","quick","muscle gain"]},
];

// ── LOGIN SYSTEM ──────────────────────────────────────────────────────────
function LoginScreen({onLogin}){
  const[mode,setMode]=useState("login"); // login | signup | coach-apply
  const[name,setName]=useState("");
  const[email,setEmail]=useState("");
  const[pin,setPin]=useState("");
  const[confirm,setConfirm]=useState("");
  const[error,setError]=useState("");
  const[submitted,setSubmitted]=useState(false);

  // Coach application form state
  const[app,setApp]=useState({
    fullName:"",email:"",phone:"",location:"",
    certifications:"",yearsExperience:"",specialties:"",
    currentClients:"",platformExperience:"",
    vulnerable:"",vulnerableDetails:"",
    boundaries:"",emergencyProtocol:"",
    ethicsAgreement:false,safetyAgreement:false,accuracyAgreement:false,
    references:"",whyCoach:"",additionalInfo:"",
  });
  const setA=(k,v)=>setApp(p=>({...p,[k]:v}));

  const doSignup=()=>{
    if(!name.trim()){setError("Please enter your name");return;}
    if(!email.trim()||!email.includes("@")){setError("Valid email required");return;}
    if(pin.length<4){setError("PIN must be at least 4 digits");return;}
    if(pin!==confirm){setError("PINs don't match");return;}
    const users=JSON.parse(localStorage.getItem("fl_users")||"[]");
    if(users.find(u=>u.name.toLowerCase()===name.toLowerCase())){setError("Name already taken");return;}
    const user={id:Date.now(),name:name.trim(),email:email.trim(),pin,role:"user",createdAt:new Date().toISOString()};
    localStorage.setItem("fl_users",JSON.stringify([...users,user]));
    localStorage.setItem("fl_session",JSON.stringify({userId:user.id,name:user.name,role:user.role}));
    onLogin(user);
  };

  const doLogin=()=>{
    if(!name.trim()||!pin){setError("Enter your name and PIN");return;}
    const users=JSON.parse(localStorage.getItem("fl_users")||"[]");
    const user=users.find(u=>u.name.toLowerCase()===name.toLowerCase()&&u.pin===pin);
    if(!user){setError("Name or PIN incorrect");return;}
    localStorage.setItem("fl_session",JSON.stringify({userId:user.id,name:user.name,role:user.role}));
    onLogin(user);
  };

  const submitCoachApp=()=>{
    const required=["fullName","email","phone","certifications","yearsExperience","vulnerable","vulnerableDetails","boundaries","emergencyProtocol","references","whyCoach"];
    for(const k of required){if(!app[k]?.trim()){setError(`Please complete: ${k.replace(/([A-Z])/g," $1").toLowerCase()}`);return;}}
    if(!app.ethicsAgreement||!app.safetyAgreement||!app.accuracyAgreement){setError("You must agree to all three commitments to apply");return;}
    // Store application for admin review
    const apps=JSON.parse(localStorage.getItem("fl_coach_apps")||"[]");
    localStorage.setItem("fl_coach_apps",JSON.stringify([...apps,{...app,id:Date.now(),status:"pending",submittedAt:new Date().toISOString()}]));
    setSubmitted(true);
  };

  const iStyle={width:"100%",background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:C.text,fontFamily:"DM Mono",fontSize:12,outline:"none",colorScheme:"dark",boxSizing:"border-box"};
  const taStyle={...iStyle,resize:"vertical",minHeight:80,lineHeight:1.6};
  const SectionHead=({n,title,color=C.coach})=>(
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 0 8px",borderTop:`1px solid ${C.border}`,marginTop:8}}>
      <div style={{width:26,height:26,borderRadius:7,background:color+"22",border:`1px solid ${color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Bebas Neue",fontSize:13,color,flexShrink:0}}>{n}</div>
      <span style={{fontFamily:"Bebas Neue",fontSize:15,color:C.text,letterSpacing:1}}>{title}</span>
    </div>
  );

  if(mode==="coach-apply"){
    if(submitted) return(
      <div style={{position:"fixed",inset:0,background:C.bg,zIndex:500,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,textAlign:"center"}}>
        <div style={{width:"100%",maxWidth:420}}>
          <div style={{fontSize:52,marginBottom:16}}>📋</div>
          <div style={{fontFamily:"Bebas Neue",fontSize:32,color:C.accent,letterSpacing:3,marginBottom:12}}>APPLICATION SUBMITTED</div>
          <div style={{fontSize:12,color:C.muted,lineHeight:1.9,marginBottom:24}}>
            Thank you for applying to become a FUELLOG coach.<br/><br/>
            Your application will be reviewed by our team within <strong style={{color:C.text}}>3–5 business days</strong>. We take coach vetting seriously to protect the safety of all our users, especially those in vulnerable situations.<br/><br/>
            You will receive an email at <strong style={{color:C.accent}}>{app.email}</strong> with your decision and, if approved, your unique coach access code.
          </div>
          <button onClick={()=>{setMode("login");setSubmitted(false);}} style={{padding:"14px 28px",borderRadius:12,border:"none",background:C.accent,color:"#000",fontFamily:"Bebas Neue",fontSize:18,letterSpacing:2,cursor:"pointer"}}>BACK TO SIGN IN</button>
        </div>
      </div>
    );

    return(
      <div style={{position:"fixed",inset:0,background:C.bg,zIndex:500,overflowY:"auto"}}>
        <div style={{maxWidth:480,margin:"0 auto",padding:"32px 20px 80px"}}>
          {/* Header */}
          <button onClick={()=>setMode("login")} style={{background:"none",border:"none",color:C.muted,fontFamily:"DM Mono",fontSize:11,cursor:"pointer",marginBottom:20,letterSpacing:1}}>← BACK TO SIGN IN</button>
          <div style={{fontFamily:"Bebas Neue",fontSize:36,color:C.coach,letterSpacing:3,lineHeight:1}}>COACH APPLICATION</div>
          <div style={{fontSize:11,color:C.muted,marginTop:6,marginBottom:8,lineHeight:1.7}}>FUELLOG takes the safety of every user seriously — especially those who may be in vulnerable situations. All coach applications are reviewed by our team before approval. Providing false information will result in permanent removal.</div>

          {/* Safety warning */}
          <div style={{background:C.danger+"15",border:`1px solid ${C.danger}44`,borderRadius:12,padding:"14px 16px",marginBottom:20}}>
            <div style={{fontFamily:"Bebas Neue",fontSize:16,color:C.danger,letterSpacing:1,marginBottom:6}}>⚠ READ BEFORE APPLYING</div>
            <div style={{fontSize:11,color:C.muted,lineHeight:1.8}}>
              FUELLOG coaches may work with people experiencing eating disorders, body dysmorphia, mental health challenges, or other vulnerabilities. Your responses below will be used to assess your fitness to work with these populations. We will reject applications that show insufficient training or poor professional boundaries.
            </div>
          </div>

          <div style={{display:"flex",flexDirection:"column",gap:12}}>

            <SectionHead n="1" title="PERSONAL INFORMATION"/>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>FULL LEGAL NAME *</label><input style={iStyle} type="text" placeholder="As it appears on your certifications" value={app.fullName} onChange={e=>setA("fullName",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>EMAIL ADDRESS *</label><input style={iStyle} type="email" placeholder="Your professional email" value={app.email} onChange={e=>setA("email",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>PHONE NUMBER *</label><input style={iStyle} type="tel" placeholder="For identity verification" value={app.phone} onChange={e=>setA("phone",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>CITY / STATE / COUNTRY *</label><input style={iStyle} type="text" placeholder="Where you are based" value={app.location} onChange={e=>setA("location",e.target.value)}/></div>
            </div>

            <SectionHead n="2" title="QUALIFICATIONS & EXPERIENCE"/>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>CERTIFICATIONS & CREDENTIALS *<span style={{color:C.danger}}> (required)</span></label><textarea style={taStyle} placeholder="List all certifications: NASM, ACE, ISSA, RD, CSCS, CPT, etc. Include certification numbers if available." value={app.certifications} onChange={e=>setA("certifications",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>YEARS OF PROFESSIONAL EXPERIENCE *</label><input style={iStyle} type="text" placeholder="e.g. 5 years as CPT, 2 years nutrition coaching" value={app.yearsExperience} onChange={e=>setA("yearsExperience",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>SPECIALTIES & POPULATIONS SERVED</label><textarea style={taStyle} placeholder="e.g. strength athletes, weight loss, post-natal, seniors, youth athletes" value={app.specialties} onChange={e=>setA("specialties",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>CURRENT OR PAST CLIENT LOAD</label><input style={iStyle} type="text" placeholder="How many clients do you currently work with?" value={app.currentClients} onChange={e=>setA("currentClients",e.target.value)}/></div>
            </div>

            <SectionHead n="3" title="SAFEGUARDING & VULNERABLE USERS" color={C.danger}/>
            <div style={{background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px",marginBottom:4}}>
              <div style={{fontSize:11,color:C.muted,lineHeight:1.7}}>This section is the most important part of your application. We work with users who may have histories of disordered eating, body image issues, depression, anxiety, or other mental health conditions. Your answers here determine whether you are suitable to serve our community.</div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.danger,letterSpacing:1,display:"block",marginBottom:4}}>EXPERIENCE WITH VULNERABLE POPULATIONS *</label><textarea style={{...taStyle,minHeight:100}} placeholder="Describe your specific training and experience working with people who have eating disorders, body dysmorphia, mental health challenges, or trauma. If none, say so honestly." value={app.vulnerable} onChange={e=>setA("vulnerable",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.danger,letterSpacing:1,display:"block",marginBottom:4}}>HOW WOULD YOU HANDLE A CLIENT IN CRISIS? *</label><textarea style={{...taStyle,minHeight:100}} placeholder="Describe your protocol if a client expresses suicidal thoughts, self-harm, or a medical emergency. Include how you would refer them to appropriate professional help." value={app.vulnerableDetails} onChange={e=>setA("vulnerableDetails",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.danger,letterSpacing:1,display:"block",marginBottom:4}}>PROFESSIONAL BOUNDARIES *</label><textarea style={{...taStyle,minHeight:90}} placeholder="How do you maintain professional boundaries with clients? How do you handle clients who become overly dependent or who push those boundaries?" value={app.boundaries} onChange={e=>setA("boundaries",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.danger,letterSpacing:1,display:"block",marginBottom:4}}>EMERGENCY PROTOCOL *</label><textarea style={taStyle} placeholder="What is your emergency action plan if a client discloses an immediate risk to themselves or others?" value={app.emergencyProtocol} onChange={e=>setA("emergencyProtocol",e.target.value)}/></div>
            </div>

            <SectionHead n="4" title="REFERENCES & MOTIVATION"/>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>PROFESSIONAL REFERENCES *<br/><span style={{color:C.muted,fontWeight:400}}>Minimum 2, include name, role, and contact email</span></label><textarea style={{...taStyle,minHeight:90}} placeholder="1. Jane Smith, Head Coach at XYZ Gym — jane@xyzgym.com&#10;2. Dr. Mike Patel, Sports Medicine — mpatel@clinic.com" value={app.references} onChange={e=>setA("references",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>WHY DO YOU WANT TO COACH ON FUELLOG? *</label><textarea style={taStyle} placeholder="Tell us your motivation and what you bring to our community." value={app.whyCoach} onChange={e=>setA("whyCoach",e.target.value)}/></div>
              <div><label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>ANYTHING ELSE WE SHOULD KNOW?</label><textarea style={taStyle} placeholder="Relevant background, disciplinary history, or additional context." value={app.additionalInfo} onChange={e=>setA("additionalInfo",e.target.value)}/></div>
            </div>

            <SectionHead n="5" title="COMMITMENTS & AGREEMENTS" color={C.accent}/>
            {[
              ["ethicsAgreement","I commit to maintaining professional ethical standards at all times. I will not exploit, manipulate, or take advantage of any user regardless of their vulnerability, background, or situation."],
              ["safetyAgreement","I understand that user safety is paramount. I will immediately refer any user showing signs of a mental health crisis, eating disorder, or medical emergency to qualified professionals, and will document these referrals."],
              ["accuracyAgreement","I confirm that all information in this application is accurate and truthful. I understand that any false or misleading information will result in immediate permanent removal from the platform and may be reported to relevant professional bodies."],
            ].map(([key,text])=>(
              <div key={key} onClick={()=>setA(key,!app[key])} style={{display:"flex",gap:12,padding:"14px 16px",background:app[key]?C.accent+"15":C.card,border:`1.5px solid ${app[key]?C.accent:C.border}`,borderRadius:12,cursor:"pointer",transition:"all 0.2s",alignItems:"flex-start"}}>
                <div style={{width:22,height:22,borderRadius:6,background:app[key]?C.accent:"#1a1a1a",border:`2px solid ${app[key]?C.accent:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1,transition:"all 0.2s"}}>
                  {app[key]&&<span style={{fontSize:13,color:"#000",fontWeight:"bold"}}>✓</span>}
                </div>
                <span style={{fontSize:11,color:app[key]?C.text:C.muted,lineHeight:1.7}}>{text}</span>
              </div>
            ))}

          </div>

          {error&&<div style={{background:C.danger+"20",border:`1px solid ${C.danger}44`,borderRadius:8,padding:"10px 14px",fontSize:11,color:C.danger,marginTop:16,lineHeight:1.6}}>{error}</div>}

          <button onClick={submitCoachApp} style={{width:"100%",marginTop:20,padding:16,borderRadius:12,border:"none",background:C.coach,color:"#000",fontFamily:"Bebas Neue",fontSize:20,letterSpacing:2,cursor:"pointer"}}>SUBMIT APPLICATION →</button>
          <div style={{textAlign:"center",marginTop:12,fontSize:10,color:C.muted,lineHeight:1.7}}>Applications are reviewed within 3–5 business days.<br/>You will receive your unique access code by email if approved.</div>
        </div>
      </div>
    );
  }

  // ── STANDARD LOGIN / SIGNUP ──
  return(
    <div style={{position:"fixed",inset:0,background:C.bg,zIndex:500,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,overflowY:"auto"}}>
      <div style={{width:"100%",maxWidth:400,paddingTop:40}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{fontFamily:"Bebas Neue",fontSize:52,color:C.accent,letterSpacing:4,lineHeight:1}}>FUELLOG</div>
          <div style={{fontSize:11,color:C.muted,letterSpacing:3,marginTop:6}}>YOUR PHYSIQUE. YOUR DATA.</div>
        </div>
        <div style={{display:"flex",gap:8,marginBottom:20}}>
          {[["login","SIGN IN"],["signup","CREATE ACCOUNT"]].map(([m,l])=>(
            <button key={m} onClick={()=>{setMode(m);setError("");}} style={{flex:1,padding:"10px",borderRadius:10,border:"none",cursor:"pointer",background:mode===m?C.accent:C.card,color:mode===m?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:16,letterSpacing:2,transition:"all 0.2s"}}>{l}</button>
          ))}
        </div>
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:24}}>
          <div style={{display:"flex",flexDirection:"column",gap:12,marginBottom:16}}>
            <div>
              <label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>YOUR NAME</label>
              <input type="text" placeholder="e.g. Alex" value={name} onChange={e=>{setName(e.target.value);setError("");}} style={{width:"100%",background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:C.text,fontFamily:"DM Mono",fontSize:13,outline:"none",boxSizing:"border-box",colorScheme:"dark"}}/>
            </div>
            {mode==="signup"&&(
              <div>
                <label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>EMAIL ADDRESS</label>
                <input type="email" placeholder="you@email.com" value={email} onChange={e=>{setEmail(e.target.value);setError("");}} style={{width:"100%",background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:C.text,fontFamily:"DM Mono",fontSize:13,outline:"none",boxSizing:"border-box",colorScheme:"dark"}}/>
              </div>
            )}
            <div>
              <label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>PIN (4+ digits)</label>
              <input type="password" inputMode="numeric" placeholder="••••" value={pin} onChange={e=>{setPin(e.target.value.replace(/\D/g,""));setError("");}} maxLength={8} style={{width:"100%",background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:C.text,fontFamily:"DM Mono",fontSize:20,outline:"none",letterSpacing:6,colorScheme:"dark",boxSizing:"border-box"}}/>
            </div>
            {mode==="signup"&&(
              <div>
                <label style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,display:"block",marginBottom:4}}>CONFIRM PIN</label>
                <input type="password" inputMode="numeric" placeholder="••••" value={confirm} onChange={e=>{setConfirm(e.target.value.replace(/\D/g,""));setError("");}} maxLength={8} style={{width:"100%",background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:C.text,fontFamily:"DM Mono",fontSize:20,outline:"none",letterSpacing:6,colorScheme:"dark",boxSizing:"border-box"}}/>
              </div>
            )}
          </div>
          {error&&<div style={{background:C.danger+"20",border:`1px solid ${C.danger}44`,borderRadius:8,padding:"8px 12px",fontSize:11,color:C.danger,marginBottom:12}}>{error}</div>}
          <Btn label={mode==="login"?"SIGN IN →":"CREATE ACCOUNT →"} onClick={mode==="login"?doLogin:doSignup}/>
        </div>
        {/* Coach application link */}
        <div style={{marginTop:20,padding:"16px",background:C.coach+"12",border:`1px solid ${C.coach}33`,borderRadius:12,textAlign:"center"}}>
          <div style={{fontFamily:"Bebas Neue",fontSize:16,color:C.coach,letterSpacing:1,marginBottom:6}}>ARE YOU A COACH?</div>
          <div style={{fontSize:11,color:C.muted,lineHeight:1.7,marginBottom:12}}>Coaches must apply and be vetted before accessing coach features. This protects the safety of all our users.</div>
          <button onClick={()=>{setMode("coach-apply");setError("");}} style={{padding:"10px 24px",borderRadius:10,border:`1px solid ${C.coach}`,background:"none",color:C.coach,fontFamily:"Bebas Neue",fontSize:15,letterSpacing:2,cursor:"pointer"}}>APPLY TO BECOME A COACH →</button>
        </div>
        <div style={{textAlign:"center",marginTop:16,fontSize:10,color:C.muted,lineHeight:1.7}}>
          🔒 Your data is stored securely on this device.<br/>Your PIN protects your personal health information.
        </div>
      </div>
    </div>
  );
}

// ── RECIPE CARD ───────────────────────────────────────────────────────────
function RecipeCard({recipe,onUse,expanded,onToggle}){
  const CAT_COLORS={Breakfast:C.accent,Lunch:C.protein,Dinner:C.carbs,Snack:C.orange};
  const color=CAT_COLORS[recipe.category]||C.muted;
  return(
    <div style={{background:C.card,border:`1px solid ${expanded?color:C.border}`,borderRadius:14,overflow:"hidden",transition:"border-color 0.2s"}}>
      <div onClick={onToggle} style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",cursor:"pointer"}}>
        <div style={{width:44,height:44,borderRadius:10,background:color+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>
          {recipe.category==="Breakfast"?"🌅":recipe.category==="Lunch"?"☀️":recipe.category==="Dinner"?"🌙":"⚡"}
        </div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontFamily:"Bebas Neue",fontSize:17,color:C.text,letterSpacing:0.5}}>{recipe.name}</div>
          <div style={{display:"flex",gap:8,marginTop:2,flexWrap:"wrap"}}>
            <span style={{fontSize:10,color:color}}>{recipe.category}</span>
            <span style={{fontSize:10,color:C.muted}}>·</span>
            <span style={{fontSize:10,color:C.muted}}>{recipe.time} min</span>
            <span style={{fontSize:10,color:C.muted}}>·</span>
            <span style={{fontSize:10,color:C.calories}}>{recipe.calories} kcal</span>
            <span style={{fontSize:10,color:C.protein}}>{recipe.protein}g P</span>
          </div>
        </div>
        <span style={{color:C.muted,fontSize:16,transform:expanded?"rotate(90deg)":"none",transition:"transform 0.2s",flexShrink:0}}>›</span>
      </div>
      {expanded&&(
        <div style={{borderTop:`1px solid ${C.border}`,padding:"14px 16px"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:14}}>
            {[["KCAL",recipe.calories,C.calories],["PRO",`${recipe.protein}g`,C.protein],["CARB",`${recipe.carbs}g`,C.carbs],["FAT",`${recipe.fat}g`,C.fat]].map(([l,v,c])=>(
              <div key={l} style={{background:C.card2,borderRadius:8,padding:"8px 6px",textAlign:"center"}}><div style={{fontFamily:"Bebas Neue",fontSize:16,color:c}}>{v}</div><div style={{fontSize:9,color:C.muted}}>{l}</div></div>
            ))}
          </div>
          <div style={{marginBottom:12}}>
            <div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>INGREDIENTS</div>
            {recipe.ingredients.map((ing,i)=><div key={i} style={{display:"flex",gap:8,marginBottom:4}}><span style={{color:color,flexShrink:0}}>▸</span><span style={{fontSize:11,color:C.muted}}>{ing}</span></div>)}
          </div>
          <div style={{marginBottom:14}}>
            <div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>STEPS</div>
            {recipe.steps.map((step,i)=><div key={i} style={{display:"flex",gap:10,marginBottom:6}}><span style={{fontFamily:"Bebas Neue",fontSize:14,color:color,flexShrink:0,width:18}}>{i+1}</span><span style={{fontSize:11,color:C.muted,lineHeight:1.5}}>{step}</span></div>)}
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={onUse} style={{flex:1,padding:"11px",borderRadius:10,border:"none",background:color,color:"#000",fontFamily:"Bebas Neue",fontSize:15,letterSpacing:1.5,cursor:"pointer"}}>+ LOG THIS MEAL</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── CALENDAR VIEW ─────────────────────────────────────────────────────────
function CalendarView({meals,workoutLogs,weightLog}){
  const[selectedDate,setSelectedDate]=useState(new Date().toISOString().slice(0,10));
  const[viewMonth,setViewMonth]=useState(new Date());
  const today=new Date().toISOString().slice(0,10);

  const year=viewMonth.getFullYear(),month=viewMonth.getMonth();
  const firstDay=new Date(year,month,1).getDay();
  const daysInMonth=new Date(year,month+1,0).getDate();
  const prevMonth=()=>setViewMonth(d=>new Date(d.getFullYear(),d.getMonth()-1,1));
  const nextMonth=()=>setViewMonth(d=>new Date(d.getFullYear(),d.getMonth()+1,1));

  const dateStr=(d)=>`${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;

  const dayData=(ds)=>({
    hasMeals: meals.some(m=>m.date===ds||(m.time&&ds===today&&!m.date)),
    hasWorkout: workoutLogs.some(w=>w.date===ds),
    hasWeight: weightLog.some(w=>w.date===ds),
    calories: meals.filter(m=>m.date===ds||(ds===today&&!m.date)).reduce((a,m)=>a+ +m.calories,0),
  });

  const selMeals=meals.filter(m=>m.date===selectedDate||(selectedDate===today&&!m.date));
  const selWorkouts=workoutLogs.filter(w=>w.date===selectedDate);
  const selWeight=weightLog.filter(w=>w.date===selectedDate);
  const selTotals=selMeals.reduce((a,m)=>({cal:a.cal+ +m.calories,pro:a.pro+ +m.protein,carb:a.carb+ +m.carbs,fat:a.fat+ +m.fat}),{cal:0,pro:0,carb:0,fat:0});

  return(
    <div>
      {/* Month navigator */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <button onClick={prevMonth} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 14px",color:C.muted,cursor:"pointer",fontSize:16}}>‹</button>
        <span style={{fontFamily:"Bebas Neue",fontSize:22,color:C.text,letterSpacing:2}}>{viewMonth.toLocaleDateString("en-US",{month:"long",year:"numeric"}).toUpperCase()}</span>
        <button onClick={nextMonth} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 14px",color:C.muted,cursor:"pointer",fontSize:16}}>›</button>
      </div>
      {/* Day labels */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginBottom:4}}>
        {["S","M","T","W","T","F","S"].map((d,i)=><div key={i} style={{textAlign:"center",fontSize:9,color:C.muted,padding:"4px 0"}}>{d}</div>)}
      </div>
      {/* Calendar grid */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginBottom:18}}>
        {Array.from({length:firstDay},(_,i)=><div key={`e${i}`}/>)}
        {Array.from({length:daysInMonth},(_,i)=>{
          const d=i+1;
          const ds=dateStr(d);
          const data=dayData(ds);
          const isToday=ds===today;
          const isSel=ds===selectedDate;
          return(
            <button key={d} onClick={()=>setSelectedDate(ds)} style={{aspectRatio:"1",borderRadius:8,border:`1.5px solid ${isSel?C.accent:isToday?C.accent+"44":C.border}`,background:isSel?C.accent+"22":isToday?C.accent+"0a":C.card,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2,padding:2,transition:"all 0.15s"}}>
              <span style={{fontFamily:"Bebas Neue",fontSize:13,color:isSel?C.accent:isToday?C.accent:C.muted}}>{d}</span>
              <div style={{display:"flex",gap:2}}>
                {data.hasMeals&&<div style={{width:4,height:4,borderRadius:2,background:C.calories}}/>}
                {data.hasWorkout&&<div style={{width:4,height:4,borderRadius:2,background:C.orange}}/>}
                {data.hasWeight&&<div style={{width:4,height:4,borderRadius:2,background:C.purple}}/>}
              </div>
            </button>
          );
        })}
      </div>
      {/* Legend */}
      <div style={{display:"flex",gap:14,marginBottom:16}}>
        {[[C.calories,"Meals logged"],[C.orange,"Workout"],[C.purple,"Weigh-in"]].map(([c,l])=>(
          <div key={l} style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:8,height:8,borderRadius:4,background:c}}/><span style={{fontSize:10,color:C.muted}}>{l}</span></div>
        ))}
      </div>
      {/* Selected day detail */}
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"14px 16px"}}>
        <div style={{fontFamily:"Bebas Neue",fontSize:18,color:C.text,letterSpacing:1,marginBottom:12}}>
          {new Date(selectedDate+"T12:00:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}).toUpperCase()}
        </div>
        {selMeals.length===0&&selWorkouts.length===0&&selWeight.length===0&&(
          <div style={{textAlign:"center",padding:"20px 0",color:C.muted,fontSize:11}}>No data logged on this day</div>
        )}
        {selMeals.length>0&&(
          <div style={{marginBottom:12}}>
            <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:8}}>NUTRITION</div>
            <div style={{display:"flex",gap:8,marginBottom:8}}>
              {[["KCAL",Math.round(selTotals.cal),C.calories],["PRO",`${r2(selTotals.pro)}g`,C.protein],["CARB",`${r2(selTotals.carb)}g`,C.carbs],["FAT",`${r2(selTotals.fat)}g`,C.fat]].map(([l,v,c])=>(
                <div key={l} style={{flex:1,background:C.card2,borderRadius:8,padding:"8px 4px",textAlign:"center"}}><div style={{fontFamily:"Bebas Neue",fontSize:15,color:c}}>{v}</div><div style={{fontSize:8,color:C.muted}}>{l}</div></div>
              ))}
            </div>
            {selMeals.slice(0,3).map((m,i)=><div key={i} style={{fontSize:11,color:C.muted,paddingLeft:8,marginBottom:2}}>🍽 {m.name} · {m.calories} kcal</div>)}
            {selMeals.length>3&&<div style={{fontSize:10,color:C.muted,paddingLeft:8}}>+{selMeals.length-3} more</div>}
          </div>
        )}
        {selWorkouts.length>0&&(
          <div style={{marginBottom:12}}>
            <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:8}}>WORKOUTS</div>
            {selWorkouts.map((w,i)=><div key={i} style={{display:"flex",gap:8,alignItems:"center",marginBottom:4}}><span style={{fontSize:14}}>🏋️</span><span style={{fontSize:11,color:C.text}}>{w.name}</span><span style={{fontSize:10,color:C.muted}}>{w.duration?`${w.duration}min`:""}</span></div>)}
          </div>
        )}
        {selWeight.length>0&&(
          <div>
            <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:8}}>WEIGH-IN</div>
            {selWeight.map((w,i)=><div key={i} style={{fontSize:11,color:C.purple}}>⚖️ {r1(w.weight)} kg{w.note?` · "${w.note}"`:""}</div>)}
          </div>
        )}
      </div>
    </div>
  );
}

// ── SMART COACH RESPONSE ENGINE ───────────────────────────────────────────
function coachReply(input,ctx){
  const q=input.toLowerCase();
  const{calories,calorieGoal,protein,proteinGoal,carbs,carbGoal,fat,fatGoal,currentWeight,targetWeight,unit,lost,daysLeft,workoutCount,activeProgram}=ctx;
  const calPct=calorieGoal>0?Math.round((calories/calorieGoal)*100):0;
  const proPct=proteinGoal>0?Math.round((protein/proteinGoal)*100):0;
  const remP=Math.max(0,proteinGoal-protein);
  const weightGap=currentWeight&&targetWeight?Math.abs(currentWeight-targetWeight).toFixed(1):null;
  if(q.match(/progress|how.*(am|doing|going)|looking/)){
    const l=[];
    if(lost>0)l.push(`You've lost ${lost} ${unit} so far — keep it up!`);
    if(weightGap)l.push(`You're ${weightGap} ${unit} from your target.${daysLeft?` ${daysLeft} days left.`:""}`);
    if(calPct>0)l.push(`Today: ${calPct}% calories, ${proPct}% protein hit.`);
    if(workoutCount>0)l.push(`${workoutCount} workout${workoutCount!==1?"s":""} logged${activeProgram?` on ${activeProgram}`:""}.`);
    return l.length>0?l.join(" "):"Start logging meals and weight to get personalised feedback!";
  }
  if(q.match(/protein/))return proPct>=100?`Protein goal crushed (${protein}g/${proteinGoal}g)! Great work.`:`You've had ${protein}g — ${remP}g to go. Good sources: chicken (~31g/100g), Greek yogurt (~17g/170g), cottage cheese (~12g/100g).`;
  if(q.match(/calor|kcal/))return calPct===0?"Nothing logged yet — start tracking to get insights!":calPct>95?`You're at ${calPct}% of your calorie goal. Make remaining meals light and protein-focused.`:`On track at ${calPct}% today (${calories}/${calorieGoal} kcal).`;
  if(q.match(/before.*workout|pre.?workout/))return"Eat 1.5–2 hours before training: 30–40g protein + 40–60g carbs. Chicken + rice, oats + protein powder, or Greek yogurt + banana all work great.";
  if(q.match(/after.*workout|post.?workout|recovery/))return"Within 1–2 hours post-workout: 30–40g protein + fast carbs to replenish glycogen. A shake + banana is fast; chicken and rice is ideal.";
  if(q.match(/lose weight|weight loss|cut|deficit/))return`Target a 300–500 kcal deficit. Aim for ~${Math.round((calorieGoal||2000)-400)} kcal/day. Keep protein at ${proteinGoal||160}g+ to protect muscle mass.`;
  if(q.match(/gain muscle|build muscle|bulk/))return`Eat a 200–300 kcal surplus above maintenance. Hit ${proteinGoal||160}g+ protein daily. Progressive overload in the gym and 7–9 hours of sleep.`;
  if(q.match(/workout|train|exercise|gym/))return activeProgram?`You're on the ${activeProgram} program — stay consistent. Try to add a rep or small amount of weight each week.`:"Pick a program from the TRAIN tab. A structured program beats random workouts every time.";
  if(q.match(/water|hydrat/))return"Aim for 2–3 litres daily — more on training days. Dehydration kills performance and mimics hunger.";
  if(q.match(/sleep|rest|recover/))return"7–9 hours of sleep is when you actually build muscle and burn fat. It's the most underrated recovery tool.";
  if(q.match(/motiv|inspire|struggling|hard|tired/)){
    const m=["Every workout is a vote for the person you're becoming.","Progress isn't visible day to day — zoom out and trust the process.","The hardest part is starting. You've already done that.","Results come from enough consistent days, not perfect days."];
    return m[Math.floor(Math.random()*m.length)];
  }
  if(q.match(/supplement|creatine|whey/))return"The only supplements with strong evidence: creatine monohydrate (3–5g/day), protein powder (to hit targets), caffeine (performance). Food first, supplements second.";
  const def=["Ask me about nutrition, training, recovery, or your progress.","Today's priority: hit your protein goal and get your workout in.","Consistency beats perfection every single time."];
  return def[Math.floor(Math.random()*def.length)];
}

// ── SHARED UI ──────────────────────────────────────────────────────────────
function Ring({value,goal,color,label,size=76}){
  const r=(size-12)/2,circ=2*Math.PI*r,pct=Math.min(value/goal,1);
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
      <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.border} strokeWidth={6}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={6} strokeDasharray={`${circ*pct} ${circ}`} strokeLinecap="round" style={{transition:"stroke-dasharray 0.6s cubic-bezier(0.4,0,0.2,1)"}}/>
        <text x={size/2} y={size/2+1} textAnchor="middle" dominantBaseline="middle" fill={color} fontSize={10} fontFamily="DM Mono" fontWeight="500" style={{transform:`rotate(90deg)`,transformOrigin:`${size/2}px ${size/2}px`}}>{Math.round(pct*100)}%</text>
      </svg>
      <span style={{color:C.muted,fontSize:9,letterSpacing:1,textTransform:"uppercase"}}>{label}</span>
      <span style={{color:C.text,fontSize:10}}>{value}<span style={{color:C.muted}}>/{goal}</span></span>
    </div>
  );
}

function PhotoBox({preview,onFile,height=110,icon="📸",hint="tap to add photo"}){
  const ref=useRef();
  return(
    <>
      <div onClick={()=>ref.current.click()} style={{width:"100%",height,borderRadius:12,border:`2px dashed ${preview?C.accent:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",overflow:"hidden",background:"#0d0d0d"}}>
        {preview?<img src={preview} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<div style={{textAlign:"center",color:C.muted}}><div style={{fontSize:26,marginBottom:4}}>{icon}</div><div style={{fontFamily:"DM Mono",fontSize:10}}>{hint}</div></div>}
      </div>
      <input ref={ref} type="file" accept="image/*" style={{display:"none"}} onChange={e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=ev=>onFile(ev.target.result);rd.readAsDataURL(f);}}/>
    </>
  );
}

function Drawer({title,onClose,children}){
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:200}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:"20px 20px 0 0",padding:24,width:"100%",maxWidth:480,maxHeight:"92vh",overflowY:"auto",animation:"slideUp 0.25s ease"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <span style={{fontFamily:"Bebas Neue",fontSize:24,color:C.text,letterSpacing:2}}>{title}</span>
          <button onClick={onClose} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,fontSize:20,cursor:"pointer"}}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FInput({label,color=C.muted,...props}){
  return(
    <div>
      <label style={{fontFamily:"DM Mono",fontSize:10,color,letterSpacing:1,display:"block",marginBottom:4}}>{label}</label>
      <input {...props} style={{width:"100%",background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:color===C.muted?C.text:color,fontFamily:"DM Mono",fontSize:13,outline:"none",boxSizing:"border-box",colorScheme:"dark"}}/>
    </div>
  );
}

function Btn({label,disabled,onClick,color=C.accent}){
  return(
    <button onClick={onClick} style={{width:"100%",padding:14,borderRadius:10,border:"none",background:disabled?"#1e1e1e":color,color:disabled?C.muted:"#000",fontFamily:"Bebas Neue",fontSize:20,letterSpacing:2,cursor:disabled?"not-allowed":"pointer",transition:"all 0.2s"}}>{label}</button>
  );
}

function Spark({data,goal,unit,width=300,height=60}){
  if(data.length<2)return null;
  const d=data.map(x=>toDispW(x.weight,unit));
  const gd=toDispW(goal,unit);
  const mn=Math.min(...d,gd)-1,mx=Math.max(...d)+1;
  const xs=width/(data.length-1),ty=w=>height-((w-mn)/(mx-mn))*height;
  const pts=d.map((w,i)=>`${i*xs},${ty(w)}`).join(" ");
  const gy=ty(gd);
  return(
    <svg width={width} height={height} style={{overflow:"visible"}}>
      <line x1={0} y1={gy} x2={width} y2={gy} stroke={C.accent} strokeWidth={1} strokeDasharray="4 3" opacity={0.5}/>
      <polyline points={pts} fill="none" stroke={C.purple} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/>
      {d.map((w,i)=><circle key={i} cx={i*xs} cy={ty(w)} r={i===d.length-1?4:2.5} fill={i===d.length-1?C.purple:C.card} stroke={C.purple} strokeWidth={1.5}/>)}
      <text x={width+4} y={gy+4} fill={C.accent} fontSize={9} fontFamily="DM Mono">GOAL</text>
    </svg>
  );
}

// ── FOOD ROW ───────────────────────────────────────────────────────────────
function FoodRow({food,onPick}){
  return(
    <div onClick={()=>onPick(food)} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 12px",background:C.card2,borderRadius:10,cursor:"pointer",border:"1px solid transparent",transition:"border-color 0.15s"}} onMouseEnter={e=>e.currentTarget.style.borderColor=C.border} onMouseLeave={e=>e.currentTarget.style.borderColor="transparent"}>
      <div style={{width:38,height:38,borderRadius:8,background:C.card,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>🍽</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontFamily:"DM Mono",fontSize:12,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{food.name}</div>
        <div style={{display:"flex",gap:8,marginTop:3}}>
          <span style={{fontSize:10,color:C.calories}}>{food.cal} kcal</span>
          <span style={{fontSize:10,color:C.protein}}>{food.pro}g P</span>
          <span style={{fontSize:10,color:C.carbs}}>{food.carb}g C</span>
          <span style={{fontSize:10,color:C.fat}}>{food.fat}g F</span>
        </div>
      </div>
      <span style={{color:C.muted,fontSize:18}}>›</span>
    </div>
  );
}

function AddMealDrawer({slotName,onAdd,onClose,recentFoods=[],savedMeals=[],onSaveMeal}){
  const[mode,setMode]=useState("search");
  const[stage,setStage]=useState("list");
  const[query,setQuery]=useState("");
  const[selected,setSelected]=useState(null);
  const[servingVal,setServingVal]=useState(100);
  const[servingUnit,setServingUnit]=useState("g");
  const[photo,setPhoto]=useState(null);
  const[time,setTime]=useState(new Date().toTimeString().slice(0,5));
  const[manual,setManual]=useState({name:"",calories:"",protein:"",carbs:"",fat:""});
  const[quickAdd,setQuickAdd]=useState({name:"",calories:"",protein:"",carbs:"",fat:""});
  const[browsecat,setBrowsecat]=useState(null);
  const dq=useDebounce(query,150);
  const results=mode==="search"?searchFoods(dq):[];
  const CATS=[...new Set(FOOD_DB.map(f=>f.cat))];
  const servingGrams=SERVING_UNITS[servingUnit].toG(servingVal);
  const sc=selected?{
    calories:r2(selected.cal*servingGrams/selected.serving),
    protein: r2(selected.pro*servingGrams/selected.serving),
    carbs:   r2(selected.carb*servingGrams/selected.serving),
    fat:     r2(selected.fat*servingGrams/selected.serving),
  }:null;
  const pick=f=>{setSelected(f);setServingVal(SERVING_UNITS[servingUnit].fromG(f.serving));setStage("detail");};
  const doAdd=()=>{
    if(mode==="manual"){
      if(!manual.name||!manual.calories)return;
      onAdd({name:manual.name,photo,time,calories:r2(+manual.calories),protein:r2(+manual.protein||0),carbs:r2(+manual.carbs||0),fat:r2(+manual.fat||0)});
    }else if(mode==="quick"){
      if(!quickAdd.calories)return;
      onAdd({name:quickAdd.name||"Quick Add",photo:null,time,calories:r2(+quickAdd.calories),protein:r2(+quickAdd.protein||0),carbs:r2(+quickAdd.carbs||0),fat:r2(+quickAdd.fat||0)});
    }else{
      onAdd({name:selected.name,photo,time,...sc,_foodRef:selected});
    }
  };

  const MODES=[["search","🔍 SEARCH"],["quick","⚡ QUICK ADD"],["manual","✏️ MANUAL"]];

  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:200}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:"20px 20px 0 0",width:"100%",maxWidth:480,maxHeight:"92vh",overflowY:"auto",animation:"slideUp 0.25s ease"}}>
        <div style={{padding:"20px 20px 0"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              {(stage==="detail"||browsecat)&&<button onClick={()=>{setStage("list");setBrowsecat(null);setSelected(null);}} style={{background:"none",border:"none",color:C.muted,fontSize:20,cursor:"pointer",padding:"4px 8px"}}>←</button>}
              <span style={{fontFamily:"Bebas Neue",fontSize:22,color:C.text,letterSpacing:2}}>
                {mode==="manual"?"MANUAL":mode==="quick"?"QUICK ADD":stage==="detail"?`ADD · ${slotName.toUpperCase()}`:browsecat?browsecat.toUpperCase():`SEARCH · ${slotName.toUpperCase()}`}
              </span>
            </div>
            <button onClick={onClose} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,fontSize:20,cursor:"pointer"}}>×</button>
          </div>
          <div style={{display:"flex",gap:6,marginBottom:14}}>
            {MODES.map(([m,l])=>(
              <button key={m} onClick={()=>{setMode(m);setStage("list");setBrowsecat(null);}} style={{flex:1,padding:"8px 4px",borderRadius:8,border:"none",cursor:"pointer",background:mode===m?C.accent:C.card2,color:mode===m?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:12,letterSpacing:1,transition:"all 0.15s"}}>{l}</button>
            ))}
          </div>
        </div>

        {/* ── QUICK ADD ── */}
        {mode==="quick"&&(
          <div style={{padding:"0 20px 24px"}}>
            <div style={{background:C.accent+"15",border:`1px solid ${C.accent}33`,borderRadius:10,padding:"10px 14px",marginBottom:16,fontSize:11,color:C.accent}}>
              ⚡ Enter macros directly — no food search needed. Great for meal prep, estimates, or home cooking.
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
              <FInput label="NAME (optional)" type="text" placeholder="e.g. My Meal Prep Bowl" value={quickAdd.name} onChange={e=>setQuickAdd(p=>({...p,name:e.target.value}))}/>
              <FInput label="TIME" type="time" value={time} onChange={e=>setTime(e.target.value)}/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {[["calories","CALORIES (kcal)",C.calories],["protein","PROTEIN (g)",C.protein],["carbs","CARBS (g)",C.carbs],["fat","FAT (g)",C.fat]].map(([k,l,c])=>(
                  <FInput key={k} label={l} color={c} type="number" min="0" placeholder="0" value={quickAdd[k]} onChange={e=>setQuickAdd(p=>({...p,[k]:e.target.value}))}/>
                ))}
              </div>
            </div>
            <Btn label="ADD TO LOG" disabled={!quickAdd.calories} onClick={doAdd}/>
          </div>
        )}

        {/* ── MANUAL ── */}
        {mode==="manual"&&(
          <div style={{padding:"0 20px 24px"}}>
            <div style={{marginBottom:14}}><PhotoBox preview={photo} onFile={setPhoto}/></div>
            <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:14}}>
              <FInput label="MEAL NAME" type="text" placeholder="e.g. Homemade Smoothie" value={manual.name} onChange={e=>setManual(p=>({...p,name:e.target.value}))}/>
              <FInput label="TIME" type="time" value={time} onChange={e=>setTime(e.target.value)}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
              {[["calories","CALORIES",C.calories],["protein","PROTEIN (g)",C.protein],["carbs","CARBS (g)",C.carbs],["fat","FAT (g)",C.fat]].map(([k,l,c])=>(
                <FInput key={k} label={l} color={c} type="number" min="0" placeholder="0" value={manual[k]} onChange={e=>setManual(p=>({...p,[k]:e.target.value}))}/>
              ))}
            </div>
            <Btn label="LOG MEAL" disabled={!manual.name||!manual.calories} onClick={doAdd}/>
          </div>
        )}

        {/* ── SEARCH LIST ── */}
        {mode==="search"&&stage==="list"&&(
          <div style={{padding:"0 20px 24px"}}>
            <input autoFocus type="text" placeholder="Search foods…" value={query} onChange={e=>{setQuery(e.target.value);setBrowsecat(null);}} style={{width:"100%",background:"#0d0d0d",border:`1px solid ${query?C.accent:C.border}`,borderRadius:10,padding:"12px 14px",color:C.text,fontFamily:"DM Mono",fontSize:13,outline:"none",boxSizing:"border-box",colorScheme:"dark",marginBottom:12}}/>

            {/* Saved meals */}
            {!query&&!browsecat&&savedMeals.length>0&&(
              <div style={{marginBottom:16}}>
                <div style={{fontSize:10,color:C.accent,letterSpacing:2,marginBottom:8}}>⭐ SAVED MEALS</div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {savedMeals.map((sm,i)=>(
                    <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:C.card2,borderRadius:10,cursor:"pointer",border:`1px solid ${C.accent}22`}} onClick={()=>onAdd({...sm,time})}>
                      <span style={{fontSize:16}}>⭐</span>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontFamily:"DM Mono",fontSize:12,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{sm.name}</div>
                        <div style={{display:"flex",gap:8,marginTop:2}}><span style={{fontSize:10,color:C.calories}}>{sm.calories} kcal</span><span style={{fontSize:10,color:C.protein}}>{sm.protein}g P</span><span style={{fontSize:10,color:C.carbs}}>{sm.carbs}g C</span><span style={{fontSize:10,color:C.fat}}>{sm.fat}g F</span></div>
                      </div>
                      <button onClick={e=>{e.stopPropagation();setSavedMeals(p=>p.filter((_,j)=>j!==i));}} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:14,padding:4,flexShrink:0}}>×</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent foods */}
            {!query&&!browsecat&&recentFoods.length>0&&(
              <div style={{marginBottom:16}}>
                <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:8}}>🕐 RECENT</div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {recentFoods.slice(0,5).map((rf,i)=>(
                    <div key={i} onClick={()=>pick(rf)} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:C.card2,borderRadius:10,cursor:"pointer",border:"1px solid transparent",transition:"border-color 0.15s"}} onMouseEnter={e=>e.currentTarget.style.borderColor=C.border} onMouseLeave={e=>e.currentTarget.style.borderColor="transparent"}>
                      <span style={{fontSize:16}}>🕐</span>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontFamily:"DM Mono",fontSize:12,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{rf.name}</div>
                        <div style={{display:"flex",gap:8,marginTop:2}}><span style={{fontSize:10,color:C.calories}}>{rf.cal} kcal</span><span style={{fontSize:10,color:C.protein}}>{rf.pro}g P</span><span style={{fontSize:10,color:C.muted}}>/{rf.serving}g</span></div>
                      </div>
                      <span style={{color:C.muted,fontSize:16}}>›</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!query&&!browsecat&&(
              <>
                <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:10}}>BROWSE CATEGORY</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  {CATS.map(cat=><button key={cat} onClick={()=>setBrowsecat(cat)} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px",cursor:"pointer",textAlign:"left"}}><div style={{fontFamily:"DM Mono",fontSize:12,color:C.text}}>{cat}</div><div style={{fontSize:9,color:C.muted,marginTop:2}}>{FOOD_DB.filter(f=>f.cat===cat).length} foods</div></button>)}
                </div>
              </>
            )}
            {!query&&browsecat&&<div style={{display:"flex",flexDirection:"column",gap:6}}>{FOOD_DB.filter(f=>f.cat===browsecat).map(f=><FoodRow key={f.id} food={f} onPick={pick}/>)}</div>}
            {query&&<div style={{display:"flex",flexDirection:"column",gap:6}}>{results.length>0?results.map(f=><FoodRow key={f.id} food={f} onPick={pick}/>):<div style={{textAlign:"center",padding:"24px 0",color:C.muted}}><div style={{fontSize:28}}>🤷</div><div style={{fontFamily:"Bebas Neue",fontSize:15,letterSpacing:2,marginTop:6}}>NO RESULTS</div><div style={{fontSize:10,marginTop:4}}>try Quick Add or Manual</div></div>}</div>}
          </div>
        )}

        {/* ── SEARCH DETAIL ── */}
        {mode==="search"&&stage==="detail"&&selected&&(
          <div style={{padding:"0 20px 24px"}}>
            <div style={{display:"flex",gap:12,padding:14,background:C.card2,borderRadius:12,marginBottom:16}}>
              <div style={{width:52,height:52,borderRadius:10,background:C.card,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0}}>🍽</div>
              <div style={{flex:1}}><div style={{fontFamily:"DM Mono",fontSize:13,color:C.text}}>{selected.name}</div><div style={{fontSize:9,color:C.muted,marginTop:3}}>per 100g: {selected.cal} kcal · {selected.pro}g P · {selected.carb}g C · {selected.fat}g F</div></div>
            </div>
            <div style={{marginBottom:18}}>
              <div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>SERVING SIZE</div>
              <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:8}}>
                <input type="number" min="0.1" step="0.1" value={servingVal} onChange={e=>setServingVal(Math.max(0,+e.target.value))} style={{flex:1,background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:C.accent,fontFamily:"DM Mono",fontSize:15,outline:"none",textAlign:"center",colorScheme:"dark"}}/>
                <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                  {Object.entries(SERVING_UNITS).map(([key,info])=>(
                    <button key={key} onClick={()=>{const g=SERVING_UNITS[servingUnit].toG(servingVal);setServingUnit(key);setServingVal(SERVING_UNITS[key].fromG(g));}} style={{padding:"6px 10px",borderRadius:7,border:"none",cursor:"pointer",background:servingUnit===key?C.accent:C.card2,color:servingUnit===key?"#000":C.muted,fontFamily:"DM Mono",fontSize:11,transition:"all 0.15s"}}>{info.label}</button>
                  ))}
                </div>
              </div>
              <div style={{fontSize:10,color:C.muted}}>{r2(servingGrams)}g total</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:18}}>
              {[["KCAL",sc.calories,C.calories],["PRO",`${sc.protein}g`,C.protein],["CARB",`${sc.carbs}g`,C.carbs],["FAT",`${sc.fat}g`,C.fat]].map(([l,v,c])=>(
                <div key={l} style={{background:C.card2,borderRadius:10,padding:"10px 8px",textAlign:"center"}}><div style={{fontFamily:"Bebas Neue",fontSize:18,color:c,lineHeight:1}}>{v}</div><div style={{fontSize:9,color:C.muted,marginTop:3}}>{l}</div></div>
              ))}
            </div>
            <div style={{marginBottom:12}}><PhotoBox preview={photo} onFile={setPhoto} height={88} hint="add meal photo (optional)"/></div>
            <FInput label="TIME" type="time" value={time} onChange={e=>setTime(e.target.value)}/>
            <div style={{height:16}}/><Btn label="ADD TO LOG" onClick={doAdd}/>
          </div>
        )}
      </div>
    </div>
  );
}

// ── LOG WORKOUT DRAWER ─────────────────────────────────────────────────────
function WorkoutDrawer({prefill,onAdd,onClose,liftUnit}){
  const eX={name:"",sets:"3",reps:"10",weight:"",weightUnit:liftUnit||"lbs"};
  const[name,setName]=useState(prefill?.name||"");
  const[type,setType]=useState(prefill?.workoutType||"Strength");
  const[dur,setDur]=useState("");
  const[date,setDate]=useState(new Date().toISOString().slice(0,10));
  const[notes,setNotes]=useState("");
  const[exs,setExs]=useState(prefill?.exercises?.map(e=>({...e,weight:"",weightUnit:liftUnit||"lbs"}))||[{...eX}]);
  const[tip,setTip]=useState(null);
  const setEx=(i,k,v)=>setExs(p=>p.map((e,j)=>j===i?{...e,[k]:v}:e));
  return(
    <Drawer title="LOG WORKOUT" onClose={onClose}>
      <div style={{marginBottom:14}}>
        <div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>WORKOUT TYPE</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {WORKOUT_TYPES.map(t=><button key={t} onClick={()=>setType(t)} style={{padding:"6px 12px",borderRadius:20,border:"none",cursor:"pointer",background:type===t?C.orange:C.card2,color:type===t?"#000":C.muted,fontFamily:"DM Mono",fontSize:11,transition:"all 0.15s"}}>{t}</button>)}
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:14}}>
        <FInput label="SESSION NAME" type="text" placeholder="e.g. Push Day, Morning Run" value={name} onChange={e=>setName(e.target.value)}/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <FInput label="DURATION (min)" type="number" min="1" placeholder="45" value={dur} onChange={e=>setDur(e.target.value)}/>
          <FInput label="DATE" type="date" value={date} onChange={e=>setDate(e.target.value)}/>
        </div>
        <FInput label="NOTES" type="text" placeholder="How did it feel?" value={notes} onChange={e=>setNotes(e.target.value)}/>
      </div>
      <div style={{marginBottom:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <span style={{fontSize:10,color:C.muted,letterSpacing:1}}>EXERCISES ({exs.length})</span>
          <button onClick={()=>setExs(p=>[...p,{...eX}])} style={{background:C.orange+"22",border:"none",borderRadius:6,padding:"4px 10px",color:C.orange,fontFamily:"DM Mono",fontSize:11,cursor:"pointer"}}>+ ADD</button>
        </div>
        {/* Column headers */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 44px 52px 90px 24px",gap:4,marginBottom:6}}>
          {["EXERCISE","SETS","REPS","WEIGHT",""].map((h,i)=><span key={i} style={{fontSize:8,color:C.muted,letterSpacing:1}}>{h}</span>)}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {exs.map((ex,i)=>(
            <div key={i}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 44px 52px 90px 24px",gap:4,alignItems:"center"}}>
                <input type="text" placeholder="Exercise" value={ex.name} onChange={e=>setEx(i,"name",e.target.value)} style={{background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:7,padding:"8px",color:C.text,fontFamily:"DM Mono",fontSize:11,outline:"none",colorScheme:"dark",width:"100%",boxSizing:"border-box"}}/>
                <input type="number" placeholder="3" value={ex.sets} onChange={e=>setEx(i,"sets",e.target.value)} style={{background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:7,padding:"8px 4px",color:C.protein,fontFamily:"Bebas Neue",fontSize:15,outline:"none",textAlign:"center",colorScheme:"dark",width:"100%",boxSizing:"border-box"}}/>
                <input type="text" placeholder="10" value={ex.reps} onChange={e=>setEx(i,"reps",e.target.value)} style={{background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:7,padding:"8px 4px",color:C.carbs,fontFamily:"Bebas Neue",fontSize:15,outline:"none",textAlign:"center",colorScheme:"dark",width:"100%",boxSizing:"border-box"}}/>
                {/* Weight + unit toggle */}
                <div style={{display:"flex",gap:3,alignItems:"center"}}>
                  <input type="text" placeholder="0" value={ex.weight} onChange={e=>setEx(i,"weight",e.target.value)} style={{flex:1,background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:7,padding:"8px 4px",color:C.fat,fontFamily:"Bebas Neue",fontSize:14,outline:"none",textAlign:"center",colorScheme:"dark",minWidth:0,boxSizing:"border-box"}}/>
                  <button onClick={()=>setEx(i,"weightUnit",ex.weightUnit==="lbs"?"kg":"lbs")} style={{padding:"4px 5px",borderRadius:6,border:`1px solid ${C.border}`,background:C.card2,color:C.muted,fontFamily:"DM Mono",fontSize:8,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0}}>{ex.weightUnit||"lbs"}</button>
                </div>
                <button onClick={()=>setExs(p=>p.filter((_,j)=>j!==i))} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:16,padding:0,textAlign:"center"}}>×</button>
              </div>
              {EXERCISE_TIPS[ex.name]&&(
                <div style={{marginTop:4,marginLeft:2}}>
                  <button onClick={()=>setTip(tip===i?null:i)} style={{background:"none",border:"none",color:C.coach,fontFamily:"DM Mono",fontSize:9,cursor:"pointer",padding:"2px 0"}}>💡 {tip===i?"hide tip":"form tip"}</button>
                  {tip===i&&<div style={{background:C.coach+"15",border:`1px solid ${C.coach}33`,borderRadius:8,padding:"8px 10px",marginTop:4,fontSize:10,color:C.text,lineHeight:1.5}}>{EXERCISE_TIPS[ex.name]}</div>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <Btn label="SAVE SESSION" disabled={!name} onClick={()=>onAdd({name,type,duration:+dur||0,date,notes,exercises:exs})} color={C.orange}/>
    </Drawer>
  );
}

// ── LOG WEIGHT DRAWER ──────────────────────────────────────────────────────
function WeightDrawer({unit,onAdd,onClose}){
  const[f,setF]=useState({weight:"",date:new Date().toISOString().slice(0,10),note:"",photo:null});
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  return(
    <Drawer title="LOG WEIGHT" onClose={onClose}>
      <div style={{marginBottom:14}}><PhotoBox preview={f.photo} onFile={v=>set("photo",v)} icon="🤳" hint="add transformation photo" height={130}/></div>
      <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
        <FInput label={`WEIGHT (${unit})`} color={C.purple} type="number" step="0.1" placeholder={unit==="lbs"?"188.5":"85.5"} value={f.weight} onChange={e=>set("weight",e.target.value)}/>
        <FInput label="DATE" type="date" value={f.date} onChange={e=>set("date",e.target.value)}/>
        <FInput label="NOTE" type="text" placeholder="How are you feeling?" value={f.note} onChange={e=>set("note",e.target.value)}/>
      </div>
      <Btn label="LOG WEIGHT" disabled={!f.weight} onClick={()=>onAdd({...f,weightKg:toKgW(f.weight,unit)})} color={C.purple}/>
    </Drawer>
  );
}

// ── GOALS DRAWER ───────────────────────────────────────────────────────────
function GoalsDrawer({goals,onSave,onClose}){
  const[f,setF]=useState({...goals});
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  const u=f.unit||"kg",wu=f.waterUnit||"ml";
  return(
    <Drawer title="SET GOALS" onClose={onClose}>
      <div style={{display:"flex",flexDirection:"column",gap:12,marginBottom:20}}>
        <div>
          <div style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>WEIGHT UNIT</div>
          <div style={{display:"flex",gap:8}}>
            {["kg","lbs"].map(unit=><button key={unit} onClick={()=>set("unit",unit)} style={{flex:1,padding:"10px",borderRadius:8,border:"none",cursor:"pointer",background:u===unit?C.accent:C.card2,color:u===unit?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:18,letterSpacing:2,transition:"all 0.15s"}}>{unit.toUpperCase()}</button>)}
          </div>
        </div>
        <div>
          <div style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>LIFTING WEIGHT UNIT</div>
          <div style={{display:"flex",gap:8}}>
            {["lbs","kg"].map(lu=><button key={lu} onClick={()=>set("liftUnit",lu)} style={{flex:1,padding:"10px",borderRadius:8,border:"none",cursor:"pointer",background:(f.liftUnit||"lbs")===lu?C.orange:C.card2,color:(f.liftUnit||"lbs")===lu?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:18,letterSpacing:2,transition:"all 0.15s"}}>{lu.toUpperCase()}</button>)}
          </div>
        </div>
        <div>
          <div style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>BODY MEASUREMENT UNIT</div>
          <div style={{display:"flex",gap:8}}>
            {["in","cm"].map(mu=><button key={mu} onClick={()=>set("measureUnit",mu)} style={{flex:1,padding:"10px",borderRadius:8,border:"none",cursor:"pointer",background:(f.measureUnit||"in")===mu?C.teal:C.card2,color:(f.measureUnit||"in")===mu?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:18,letterSpacing:2,transition:"all 0.15s"}}>{mu.toUpperCase()}</button>)}
          </div>
        </div>
        <FInput label={`START WEIGHT (${u})`} type="number" step="0.1" value={toDispW(f.startWeight,u)} onChange={e=>set("startWeight",toKgW(e.target.value,u))}/>
        <FInput label={`TARGET WEIGHT (${u})`} color={C.accent} type="number" step="0.1" value={toDispW(f.targetWeight,u)} onChange={e=>set("targetWeight",toKgW(e.target.value,u))}/>
        <FInput label="TARGET DATE" type="date" value={f.targetDate} onChange={e=>set("targetDate",e.target.value)}/>
        <div>
          <div style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>WATER UNIT</div>
          <div style={{display:"flex",gap:6}}>
            {Object.entries(WATER_UNITS).map(([key,info])=><button key={key} onClick={()=>set("waterUnit",key)} style={{flex:1,padding:"9px 4px",borderRadius:8,border:"none",cursor:"pointer",background:wu===key?C.water:C.card2,color:wu===key?"#000":C.water,fontFamily:"Bebas Neue",fontSize:13,letterSpacing:1,transition:"all 0.15s"}}>{info.lbl.toUpperCase()}</button>)}
          </div>
        </div>
        <FInput label={`DAILY WATER GOAL (${WATER_UNITS[wu].lbl})`} color={C.water} type="number" step="any" value={WATER_UNITS[wu].fromMl(f.waterGoal||2500)} onChange={e=>set("waterGoal",WATER_UNITS[wu].toMl(+e.target.value))}/>
        <div style={{borderTop:`1px solid ${C.border}`,paddingTop:12}}>
          <div style={{fontFamily:"DM Mono",fontSize:10,color:C.muted,letterSpacing:1,marginBottom:10}}>DAILY MACRO GOALS</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {[["calories","CALORIES",C.calories],["protein","PROTEIN (g)",C.protein],["carbs","CARBS (g)",C.carbs],["fat","FAT (g)",C.fat]].map(([k,l,c])=>(
              <FInput key={k} label={l} color={c} type="number" value={f[k]} onChange={e=>set(k,+e.target.value)}/>
            ))}
          </div>
        </div>
      </div>
      <Btn label="SAVE GOALS" onClick={()=>onSave(f)}/>
      <button onClick={()=>{if(window.confirm("Clear all data and reset to defaults?")){["fl_meals","fl_weight","fl_goals","fl_water","fl_workouts","fl_program","fl_measures","fl_saved_meals","fl_recent_foods","fl_onboarded","fl_streak","fl_tasks","fl_sleep_hrs"].forEach(k=>localStorage.removeItem(k));window.location.reload();}}} style={{width:"100%",marginTop:10,padding:"10px",borderRadius:10,border:`1px solid ${C.danger}44`,background:"none",color:C.danger,fontFamily:"DM Mono",fontSize:12,cursor:"pointer",letterSpacing:1}}>🗑 CLEAR ALL DATA</button>
    </Drawer>
  );
}

// ── LOG MEASUREMENTS DRAWER ────────────────────────────────────────────────
function MeasureDrawer({onAdd,onClose,measureUnit}){
  const[date,setDate]=useState(new Date().toISOString().slice(0,10));
  const[vals,setVals]=useState({});
  const set=(k,v)=>setVals(p=>({...p,[k]:v}));
  const mu=measureUnit||"in";
  const hasAny=Object.values(vals).some(v=>v);
  // Store everything internally in cm
  const toCm=v=>mu==="in"?r2(+v*2.54):r2(+v);
  return(
    <Drawer title="LOG MEASUREMENTS" onClose={onClose}>
      <div style={{marginBottom:12,padding:"8px 12px",background:C.teal+"15",border:`1px solid ${C.teal}33`,borderRadius:8,fontSize:10,color:C.teal}}>
        Logging in {mu === "in" ? "inches" : "centimeters"} · change in ⚙ GOALS
      </div>
      <FInput label="DATE" type="date" value={date} onChange={e=>setDate(e.target.value)}/>
      <div style={{height:12}}/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
        {MEASURE_FIELDS.map(({key,label})=>(
          <FInput key={key} label={`${label.toUpperCase()} (${mu})`} color={C.teal} type="number" step="0.1" placeholder="0.0" value={vals[key]||""} onChange={e=>set(key,e.target.value)}/>
        ))}
      </div>
      <Btn label="SAVE MEASUREMENTS" disabled={!hasAny} color={C.teal} onClick={()=>onAdd({date,...Object.fromEntries(MEASURE_FIELDS.map(({key})=>[key,vals[key]?toCm(vals[key]):null]))})}/>
    </Drawer>
  );
}

// ── PROGRAM CARD ───────────────────────────────────────────────────────────
function ProgramCard({prog,isActive,onToggle,onLogDay}){
  const[exp,setExp]=useState(false);
  const[videoTip,setVideoTip]=useState(null);
  return(
    <div style={{background:C.card,border:`2px solid ${isActive?prog.color:C.border}`,borderRadius:16,overflow:"hidden",transition:"border-color 0.2s"}}>
      <div style={{padding:"16px 16px 12px",background:isActive?`${prog.color}10`:"none"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
          <span style={{fontFamily:"Bebas Neue",fontSize:22,color:prog.color,letterSpacing:1}}>{prog.label}</span>
          {isActive&&<span style={{background:prog.color,color:"#000",borderRadius:10,padding:"2px 8px",fontFamily:"DM Mono",fontSize:9}}>ACTIVE</span>}
        </div>
        <div style={{fontSize:11,color:C.muted,marginBottom:10}}>{prog.description}</div>
        <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
          {[`${prog.days} days/week`,`${prog.weeks} weeks`,`${prog.schedule.length} workout types`].map(s=><span key={s} style={{background:C.card2,borderRadius:6,padding:"4px 8px",fontSize:9,color:C.muted}}>{s}</span>)}
        </div>
        <div style={{display:"flex",gap:8}}>
          <button onClick={onToggle} style={{flex:1,padding:"10px",borderRadius:10,border:"none",cursor:"pointer",background:isActive?C.card2:prog.color,color:isActive?C.muted:"#000",fontFamily:"Bebas Neue",fontSize:16,letterSpacing:2,transition:"all 0.2s"}}>{isActive?"DEACTIVATE":"START PROGRAM"}</button>
          <button onClick={()=>setExp(e=>!e)} style={{padding:"10px 14px",borderRadius:10,border:`1px solid ${C.border}`,background:"none",color:C.muted,fontFamily:"DM Mono",fontSize:11,cursor:"pointer"}}>{exp?"▲":"▼ PLAN"}</button>
        </div>
      </div>
      {exp&&(
        <div style={{borderTop:`1px solid ${C.border}`}}>
          {prog.schedule.map((day,di)=>(
            <div key={di} style={{borderBottom:`1px solid ${C.border}`}}>
              <div style={{padding:"10px 16px",background:C.card2,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontFamily:"Bebas Neue",fontSize:15,color:prog.color,letterSpacing:1}}>{day.day}</span>
                <span style={{fontSize:10,color:C.muted}}>{day.exercises.length} exercises</span>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 40px 50px 40px",gap:4,padding:"6px 16px",background:"#0a0a0a"}}>
                {["EXERCISE","SETS","REPS","REST"].map(h=><span key={h} style={{fontSize:8,color:C.muted,letterSpacing:1}}>{h}</span>)}
              </div>
              {day.exercises.map((ex,ei)=>(
                <div key={ei} style={{borderTop:`1px solid ${C.border}`}}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 40px 50px 40px",gap:4,padding:"8px 16px",alignItems:"center"}}>
                    <div>
                      <div style={{fontFamily:"DM Mono",fontSize:12,color:C.text}}>{ex.name}</div>
                      {ex.muscles&&<div style={{fontSize:9,color:C.muted,marginTop:1}}>{ex.muscles}</div>}
                      {ex.notes&&<div style={{fontSize:9,color:C.muted,fontStyle:"italic",marginTop:1}}>{ex.notes}</div>}
                    </div>
                    <div style={{textAlign:"center"}}><div style={{fontFamily:"Bebas Neue",fontSize:16,color:C.protein}}>{ex.sets}</div><div style={{fontSize:8,color:C.muted}}>sets</div></div>
                    <div style={{textAlign:"center"}}><div style={{fontFamily:"Bebas Neue",fontSize:16,color:C.carbs}}>{ex.reps}</div><div style={{fontSize:8,color:C.muted}}>reps</div></div>
                    <div style={{textAlign:"center"}}><div style={{fontFamily:"Bebas Neue",fontSize:14,color:C.muted}}>{ex.rest}s</div><div style={{fontSize:8,color:C.muted}}>rest</div></div>
                  </div>
                  {/* Video tutorial link */}
                  <div style={{padding:"0 16px 8px",display:"flex",gap:8,alignItems:"center"}}>
                    <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(ex.videoSearch||ex.name+" form tutorial")}`} target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",gap:4,background:"#ff000015",border:"1px solid #ff000033",borderRadius:6,padding:"4px 10px",color:"#ff6b6b",fontFamily:"DM Mono",fontSize:9,textDecoration:"none",letterSpacing:0.5}}>
                      ▶ WATCH TUTORIAL
                    </a>
                    {EXERCISE_TIPS[ex.name]&&(
                      <button onClick={()=>setVideoTip(videoTip===`${di}-${ei}`?null:`${di}-${ei}`)} style={{background:C.coach+"15",border:`1px solid ${C.coach}33`,borderRadius:6,padding:"4px 10px",color:C.coach,fontFamily:"DM Mono",fontSize:9,cursor:"pointer",letterSpacing:0.5}}>💡 FORM TIP</button>
                    )}
                  </div>
                  {videoTip===`${di}-${ei}`&&EXERCISE_TIPS[ex.name]&&(
                    <div style={{margin:"0 16px 10px",background:C.coach+"15",border:`1px solid ${C.coach}33`,borderRadius:8,padding:"8px 10px",fontSize:10,color:C.text,lineHeight:1.5}}>{EXERCISE_TIPS[ex.name]}</div>
                  )}
                </div>
              ))}
              <div style={{padding:"8px 16px"}}>
                <button onClick={()=>onLogDay(day,prog)} style={{width:"100%",padding:"9px",borderRadius:8,border:`1px dashed ${prog.color}55`,background:"none",color:prog.color,fontFamily:"Bebas Neue",fontSize:13,letterSpacing:1.5,cursor:"pointer"}}>▶ LOG {day.day.toUpperCase()}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── TIP CARD ───────────────────────────────────────────────────────────────
function TipCard({exercise,tip}){
  const[open,setOpen]=useState(false);
  const ytLink=`https://www.youtube.com/results?search_query=${encodeURIComponent(exercise+" form tutorial")}`;
  return(
    <div style={{background:C.card,border:`1px solid ${open?C.coach:C.border}`,borderRadius:12,overflow:"hidden",transition:"border-color 0.2s"}}>
      <div onClick={()=>setOpen(o=>!o)} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 14px",cursor:"pointer"}}>
        <span style={{fontFamily:"DM Mono",fontSize:13,color:C.text}}>{exercise}</span>
        <span style={{color:C.coach,fontSize:14,transform:open?"rotate(90deg)":"none",transition:"transform 0.2s"}}>›</span>
      </div>
      {open&&(
        <div style={{padding:"0 14px 14px",borderTop:`1px solid ${C.border}`}}>
          <div style={{paddingTop:12,fontSize:11,color:C.muted,lineHeight:1.7,marginBottom:10}}>{tip}</div>
          <a href={ytLink} target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",gap:6,background:"#ff000015",border:"1px solid #ff000033",borderRadius:8,padding:"7px 14px",color:"#ff6b6b",fontFamily:"DM Mono",fontSize:10,textDecoration:"none"}}>
            ▶ WATCH ON YOUTUBE
          </a>
        </div>
      )}
    </div>
  );
}

// ── SMART COACH CHAT ───────────────────────────────────────────────────────
function CoachChat({context}){
  const[msgs,setMsgs]=useState([{from:"coach",text:"Hey! I'm your smart coach. Ask me anything about nutrition, training, recovery or progress 💪"}]);
  const[input,setInput]=useState("");
  const endRef=useRef();
  useEffect(()=>endRef.current?.scrollIntoView({behavior:"smooth"}),[msgs]);
  const QUICK=["How's my progress?","Am I hitting enough protein?","What should I eat pre-workout?","Motivate me 💪","Tips for losing weight?","How do I build muscle?"];
  const send=(text)=>{
    const q=text||input;
    if(!q.trim())return;
    const reply=coachReply(q,context);
    setMsgs(p=>[...p,{from:"user",text:q},{from:"coach",text:reply}]);
    setInput("");
  };
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:10,paddingBottom:8}}>
        {msgs.map((m,i)=>(
          <div key={i} style={{display:"flex",justifyContent:m.from==="user"?"flex-end":"flex-start"}}>
            <div style={{maxWidth:"85%",padding:"10px 14px",borderRadius:m.from==="user"?"14px 14px 4px 14px":"14px 14px 14px 4px",background:m.from==="user"?C.accent:C.card2,color:m.from==="user"?"#000":C.text,fontFamily:"DM Mono",fontSize:12,lineHeight:1.7}}>
              {m.text}
            </div>
          </div>
        ))}
        {msgs.length===1&&(
          <div style={{display:"flex",flexDirection:"column",gap:6,marginTop:4}}>
            <div style={{fontSize:9,color:C.muted,letterSpacing:2,marginBottom:2}}>QUICK QUESTIONS</div>
            {QUICK.map(q=><button key={q} onClick={()=>send(q)} style={{background:C.coach+"15",border:`1px solid ${C.coach}33`,borderRadius:10,padding:"9px 12px",color:C.coach,fontFamily:"DM Mono",fontSize:11,cursor:"pointer",textAlign:"left"}}>{q}</button>)}
          </div>
        )}
        <div ref={endRef}/>
      </div>
      <div style={{display:"flex",gap:8,paddingTop:12,borderTop:`1px solid ${C.border}`}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ask your coach…" style={{flex:1,background:"#0d0d0d",border:`1px solid ${input?C.coach:C.border}`,borderRadius:10,padding:"10px 14px",color:C.text,fontFamily:"DM Mono",fontSize:12,outline:"none",colorScheme:"dark",transition:"border-color 0.2s"}}/>
        <button onClick={()=>send()} disabled={!input.trim()} style={{padding:"10px 16px",borderRadius:10,border:"none",background:input.trim()?C.coach:"#1e1e1e",color:input.trim()?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:15,letterSpacing:1,cursor:input.trim()?"pointer":"not-allowed",transition:"all 0.2s"}}>SEND</button>
      </div>
    </div>
  );
}

// ── QUESTIONNAIRE ──────────────────────────────────────────────────────────
function QuestionnaireView(){
  const[activeTemplate,setActiveTemplate]=useState("intake");
  const[answers,setAnswers]=useState({});
  const[submitted,setSubmitted]=useState(false);
  const[customQs,setCustomQs]=useState([]);
  const[showAddQ,setShowAddQ]=useState(false);
  const[newQ,setNewQ]=useState({text:"",type:"text",options:""});
  const tmpl=QUESTIONNAIRE_TEMPLATES[activeTemplate];
  const allQuestions=[...tmpl.questions,...customQs];
  const setAns=(id,val)=>setAnswers(p=>({...p,[id]:val}));
  const toggleMulti=(id,val)=>setAnswers(p=>{const cur=p[id]||[];return{...p,[id]:cur.includes(val)?cur.filter(x=>x!==val):[...cur,val]};});
  return(
    <div style={{flex:1,overflowY:"auto"}}>
      {/* Template tabs */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6,marginBottom:16}}>
        {Object.entries(QUESTIONNAIRE_TEMPLATES).map(([key,t])=>(
          <button key={key} onClick={()=>{setActiveTemplate(key);setAnswers({});setSubmitted(false);setCustomQs([]);}} style={{padding:"8px 4px",borderRadius:10,border:"none",cursor:"pointer",background:activeTemplate===key?C.coach:C.card,color:activeTemplate===key?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:10,letterSpacing:0.5,transition:"all 0.2s"}}>{t.label.toUpperCase()}</button>
        ))}
      </div>
      {submitted?(
        <div style={{textAlign:"center",padding:"40px 20px",background:C.card,borderRadius:14,border:`1px solid ${C.border}`}}>
          <div style={{fontSize:44,marginBottom:12}}>✅</div>
          <div style={{fontFamily:"Bebas Neue",fontSize:24,color:C.accent,letterSpacing:2,marginBottom:8}}>SUBMITTED!</div>
          <div style={{fontSize:11,color:C.muted,lineHeight:1.7,marginBottom:20}}>Responses saved. A coach can review these and follow up with you.</div>
          <button onClick={()=>{setSubmitted(false);setAnswers({});}} style={{padding:"10px 24px",borderRadius:10,border:"none",background:C.accent,color:"#000",fontFamily:"Bebas Neue",fontSize:16,letterSpacing:2,cursor:"pointer"}}>FILL AGAIN</button>
        </div>
      ):(
        <>
          <div style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px",marginBottom:16}}>
            <div style={{fontFamily:"Bebas Neue",fontSize:18,color:C.coach,letterSpacing:1,marginBottom:4}}>{tmpl.label}</div>
            <div style={{fontSize:10,color:C.muted}}>{allQuestions.length} questions · {activeTemplate==="intake"?"For new clients":"Fill in weekly"}</div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:12,marginBottom:16}}>
            {allQuestions.map((q,qi)=>(
              <div key={q.id} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px"}}>
                <div style={{fontSize:9,color:C.muted,letterSpacing:2,marginBottom:6}}>Q{qi+1}</div>
                <div style={{fontFamily:"DM Mono",fontSize:12,color:C.text,marginBottom:12,lineHeight:1.5}}>{q.text}</div>
                {q.type==="single"&&(
                  <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                    {q.options.map(opt=>(
                      <button key={opt} onClick={()=>setAns(q.id,opt)} style={{padding:"7px 14px",borderRadius:20,border:"none",cursor:"pointer",background:answers[q.id]===opt?C.coach:C.card2,color:answers[q.id]===opt?"#000":C.muted,fontFamily:"DM Mono",fontSize:11,transition:"all 0.15s"}}>{opt}</button>
                    ))}
                  </div>
                )}
                {q.type==="multi"&&(
                  <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                    {q.options.map(opt=>{const sel=(answers[q.id]||[]).includes(opt);return(
                      <button key={opt} onClick={()=>toggleMulti(q.id,opt)} style={{padding:"7px 14px",borderRadius:20,border:"none",cursor:"pointer",background:sel?C.coach+"33":C.card2,color:sel?C.coach:C.muted,border:`1px solid ${sel?C.coach+"55":C.border}`,fontFamily:"DM Mono",fontSize:11,transition:"all 0.15s"}}>{opt}</button>
                    );})}
                  </div>
                )}
                {q.type==="text"&&(
                  <textarea value={answers[q.id]||""} onChange={e=>setAns(q.id,e.target.value)} placeholder={q.placeholder||""} style={{width:"100%",background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:C.text,fontFamily:"DM Mono",fontSize:12,outline:"none",resize:"vertical",minHeight:70,lineHeight:1.6,colorScheme:"dark",boxSizing:"border-box"}}/>
                )}
              </div>
            ))}
          </div>
          {/* Add custom question */}
          {showAddQ?(
            <div style={{background:C.card,border:`1px solid ${C.coach}33`,borderRadius:12,padding:"14px 16px",marginBottom:12}}>
              <div style={{fontFamily:"Bebas Neue",fontSize:16,color:C.coach,letterSpacing:1,marginBottom:12}}>ADD CUSTOM QUESTION</div>
              <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:12}}>
                <FInput label="QUESTION TEXT" type="text" placeholder="e.g. What is your main motivation?" value={newQ.text} onChange={e=>setNewQ(p=>({...p,text:e.target.value}))}/>
                <div>
                  <div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>ANSWER TYPE</div>
                  <div style={{display:"flex",gap:6}}>
                    {["text","single","multi"].map(t=><button key={t} onClick={()=>setNewQ(p=>({...p,type:t}))} style={{flex:1,padding:"8px",borderRadius:8,border:"none",cursor:"pointer",background:newQ.type===t?C.coach:C.card2,color:newQ.type===t?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:13,letterSpacing:1,transition:"all 0.15s"}}>{t.toUpperCase()}</button>)}
                  </div>
                </div>
                {(newQ.type==="single"||newQ.type==="multi")&&(
                  <FInput label="OPTIONS (comma separated)" type="text" placeholder="e.g. Yes, No, Maybe" value={newQ.options} onChange={e=>setNewQ(p=>({...p,options:e.target.value}))}/>
                )}
              </div>
              <div style={{display:"flex",gap:8}}>
                <button onClick={()=>{
                  if(!newQ.text.trim())return;
                  const q={id:`custom_${Date.now()}`,text:newQ.text,type:newQ.type,options:newQ.type!=="text"?newQ.options.split(",").map(o=>o.trim()).filter(Boolean):[],placeholder:newQ.text};
                  setCustomQs(p=>[...p,q]);setShowAddQ(false);setNewQ({text:"",type:"text",options:""});
                }} style={{flex:1,padding:"10px",borderRadius:10,border:"none",background:newQ.text?C.coach:"#1e1e1e",color:newQ.text?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:15,letterSpacing:2,cursor:newQ.text?"pointer":"not-allowed"}}>ADD</button>
                <button onClick={()=>setShowAddQ(false)} style={{padding:"10px 16px",borderRadius:10,border:`1px solid ${C.border}`,background:"none",color:C.muted,fontFamily:"DM Mono",fontSize:12,cursor:"pointer"}}>CANCEL</button>
              </div>
            </div>
          ):(
            <button onClick={()=>setShowAddQ(true)} style={{width:"100%",padding:"10px",borderRadius:10,border:`1px dashed ${C.coach}44`,background:"none",color:C.coach,fontFamily:"Bebas Neue",fontSize:14,letterSpacing:2,cursor:"pointer",marginBottom:12}}>+ ADD CUSTOM QUESTION</button>
          )}
          <button onClick={()=>setSubmitted(true)} style={{width:"100%",padding:14,borderRadius:10,border:"none",background:C.coach,color:"#000",fontFamily:"Bebas Neue",fontSize:20,letterSpacing:2,cursor:"pointer",marginBottom:80}}>SUBMIT RESPONSES</button>
        </>
      )}
    </div>
  );
}

// ── TDEE CALCULATOR (evidence-based deficits with minimums) ────────────────
function calcTDEE({gender,age,weightKg,heightCm,activity,goal}){
  // Mifflin-St Jeor BMR — use average for non-binary/other
  let bmr;
  if(gender==="male")      bmr = 10*weightKg + 6.25*heightCm - 5*+age + 5;
  else if(gender==="female") bmr = 10*weightKg + 6.25*heightCm - 5*+age - 161;
  else                     bmr = 10*weightKg + 6.25*heightCm - 5*+age - 78; // average
  const actMult = {sedentary:1.2,light:1.375,moderate:1.55,active:1.725,very:1.9}[activity]||1.55;
  const tdee = Math.round(bmr * actMult);
  // Evidence-based: 300-500 deficit for loss, 200-300 surplus for gain
  // Minimums: 1200 kcal women/female, 1500 kcal men/male, 1350 other
  const minCal = gender==="male" ? 1500 : gender==="female" ? 1200 : 1350;
  let calGoal;
  if(goal==="lose")     calGoal = Math.max(minCal, tdee - 400);
  else if(goal==="gain") calGoal = tdee + 250;
  else                   calGoal = tdee;
  calGoal = Math.round(calGoal);
  const protein = Math.round(weightKg * (goal==="gain"?2.2:2.0));
  const fat     = Math.round(calGoal * 0.25 / 9);
  const carbs   = Math.round((calGoal - protein*4 - fat*9) / 4);
  return { calories:calGoal, protein:Math.max(protein,0), carbs:Math.max(carbs,0), fat:Math.max(fat,0) };
}

// ── ONBOARDING SCREEN ──────────────────────────────────────────────────────
function OnboardingScreen({onComplete}){
  const[step,setStep]=useState(0);
  const[f,setF]=useState({gender:"male",age:"",weightVal:"",weightUnit:"lbs",heightFt:"",heightIn:"",activity:"moderate",goal:"lose"});
  const set=(k,v)=>setF(p=>({...p,[k]:v}));

  const steps=[
    {title:"WHAT'S YOUR GOAL?",field:"goal",options:[
      {v:"lose",label:"Lose Fat",icon:"🔥",desc:"Calorie deficit to burn fat"},
      {v:"maintain",label:"Maintain",icon:"⚖️",desc:"Stay at current weight"},
      {v:"gain",label:"Build Muscle",icon:"💪",desc:"Calorie surplus for muscle"},
    ]},
    {title:"YOUR GENDER?",field:"gender",options:[
      {v:"male",label:"Male",icon:"♂️",desc:""},
      {v:"female",label:"Female",icon:"♀️",desc:""},
      {v:"nonbinary",label:"Non-Binary",icon:"⚧️",desc:"Average BMR formula used"},
      {v:"other",label:"Prefer Not to Say",icon:"🤍",desc:"Average BMR formula used"},
    ]},
    {title:"YOUR ACTIVITY LEVEL?",field:"activity",options:[
      {v:"sedentary",label:"Sedentary",icon:"🛋️",desc:"Desk job, little exercise"},
      {v:"light",label:"Light",icon:"🚶",desc:"1-3 workouts/week"},
      {v:"moderate",label:"Moderate",icon:"🏃",desc:"3-5 workouts/week"},
      {v:"active",label:"Active",icon:"🏋️",desc:"Hard training 6-7 days"},
      {v:"very",label:"Very Active",icon:"⚡",desc:"Athlete or physical job"},
    ]},
  ];

  const isLastStep = step===3;
  const canNext = step===0?true:step===1?true:step===2?true:(f.age&&f.weightVal&&(f.heightFt||f.heightCm));

  const handleFinish=()=>{
    const weightKg = f.weightUnit==="lbs" ? r1(+f.weightVal/2.20462) : r1(+f.weightVal);
    const heightCm = f.heightFt ? Math.round((+f.heightFt*12 + +(f.heightIn||0))*2.54) : +f.heightCm||170;
    const macros = calcTDEE({...f, weightKg, heightCm});
    const targetKg = f.goal==="lose" ? r1(weightKg*0.9) : f.goal==="gain" ? r1(weightKg*1.05) : weightKg;
    onComplete({
      ...macros,
      unit: f.weightUnit==="lbs"?"lbs":"kg",
      liftUnit: f.weightUnit==="lbs"?"lbs":"kg",
      measureUnit:"in",
      waterGoal:2500, waterUnit:"ml",
      startWeight:weightKg, targetWeight:targetKg,
      targetDate: new Date(Date.now()+180*86400000).toISOString().slice(0,10),
    });
  };

  return(
    <div style={{position:"fixed",inset:0,background:C.bg,zIndex:500,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{width:"100%",maxWidth:420}}>
        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{fontFamily:"Bebas Neue",fontSize:48,color:C.accent,letterSpacing:4}}>FUELLOG</div>
          <div style={{fontSize:11,color:C.muted,letterSpacing:2}}>LET'S BUILD YOUR PLAN</div>
        </div>
        {/* Progress dots */}
        <div style={{display:"flex",gap:6,justifyContent:"center",marginBottom:28}}>
          {[0,1,2,3].map(i=><div key={i} style={{width:i===step?24:8,height:8,borderRadius:4,background:i<=step?C.accent:C.border,transition:"all 0.3s"}}/>)}
        </div>

        {step<3 && (()=>{
          const s=steps[step];
          return(
            <div>
              <div style={{fontFamily:"Bebas Neue",fontSize:26,color:C.text,letterSpacing:2,marginBottom:20,textAlign:"center"}}>{s.title}</div>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {s.options.map(opt=>(
                  <button key={opt.v} onClick={()=>{set(s.field,opt.v);setTimeout(()=>setStep(p=>p+1),200);}} style={{
                    display:"flex",alignItems:"center",gap:14,padding:"14px 18px",
                    borderRadius:14,border:`2px solid ${f[s.field]===opt.v?C.accent:C.border}`,
                    background:f[s.field]===opt.v?C.accent+"18":C.card,cursor:"pointer",transition:"all 0.15s",textAlign:"left"
                  }}>
                    <span style={{fontSize:26}}>{opt.icon}</span>
                    <div>
                      <div style={{fontFamily:"Bebas Neue",fontSize:18,color:f[s.field]===opt.v?C.accent:C.text,letterSpacing:1}}>{opt.label}</div>
                      {opt.desc&&<div style={{fontSize:10,color:C.muted,marginTop:2}}>{opt.desc}</div>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {step===3&&(
          <div>
            <div style={{fontFamily:"Bebas Neue",fontSize:26,color:C.text,letterSpacing:2,marginBottom:20,textAlign:"center"}}>YOUR DETAILS</div>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <FInput label="AGE" type="number" min="13" max="100" placeholder="e.g. 28" value={f.age} onChange={e=>set("age",e.target.value)}/>
              <div>
                <div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>CURRENT WEIGHT</div>
                <div style={{display:"flex",gap:8}}>
                  <input type="number" step="0.1" placeholder={f.weightUnit==="lbs"?"185":"84"} value={f.weightVal} onChange={e=>set("weightVal",e.target.value)} style={{flex:1,background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:C.text,fontFamily:"DM Mono",fontSize:13,outline:"none",colorScheme:"dark"}}/>
                  {["lbs","kg"].map(u=><button key={u} onClick={()=>set("weightUnit",u)} style={{padding:"10px 14px",borderRadius:8,border:"none",cursor:"pointer",background:f.weightUnit===u?C.accent:C.card2,color:f.weightUnit===u?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:14,letterSpacing:1,transition:"all 0.15s"}}>{u}</button>)}
                </div>
              </div>
              <div>
                <div style={{fontSize:10,color:C.muted,letterSpacing:1,marginBottom:8}}>HEIGHT</div>
                <div style={{display:"flex",gap:8}}>
                  <input type="number" min="1" max="8" placeholder="ft" value={f.heightFt} onChange={e=>set("heightFt",e.target.value)} style={{flex:1,background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:C.text,fontFamily:"DM Mono",fontSize:13,outline:"none",colorScheme:"dark"}}/>
                  <input type="number" min="0" max="11" placeholder="in" value={f.heightIn} onChange={e=>set("heightIn",e.target.value)} style={{flex:1,background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",color:C.text,fontFamily:"DM Mono",fontSize:13,outline:"none",colorScheme:"dark"}}/>
                  <span style={{display:"flex",alignItems:"center",color:C.muted,fontSize:10,padding:"0 4px"}}>ft / in</span>
                </div>
              </div>
            </div>
            <div style={{height:20}}/>
            <button onClick={handleFinish} disabled={!f.age||!f.weightVal||!f.heightFt} style={{width:"100%",padding:16,borderRadius:12,border:"none",background:f.age&&f.weightVal&&f.heightFt?C.accent:"#1e1e1e",color:f.age&&f.weightVal&&f.heightFt?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:22,letterSpacing:3,cursor:f.age&&f.weightVal&&f.heightFt?"pointer":"not-allowed",transition:"all 0.2s"}}>BUILD MY PLAN →</button>
          </div>
        )}

        {step>0&&step<3&&<button onClick={()=>setStep(p=>p-1)} style={{display:"block",margin:"20px auto 0",background:"none",border:"none",color:C.muted,fontFamily:"DM Mono",fontSize:11,cursor:"pointer",letterSpacing:1}}>← back</button>}
      </div>
    </div>
  );
}

// ── MAIN APP ───────────────────────────────────────────────────────────────
export default function App(){
  // ── Auth ──────────────────────────────────────────────────────────────────
  const[currentUser,setCurrentUser]=useState(()=>{
    try{const s=localStorage.getItem("fl_session");return s?JSON.parse(s):null;}catch{return null;}
  });
  const isCoach=currentUser?.role==="coach";
  const handleLogin=(user)=>setCurrentUser(user);
  const handleLogout=()=>{localStorage.removeItem("fl_session");setCurrentUser(null);};
  const[tab,setTab]=useState("nutrition");
  const[meals,setMeals]=useLocalStorage("fl_meals",seedMeals);
  const[weightLog,setWeightLog]=useLocalStorage("fl_weight",seedWeight);
  const[goals,setGoals]=useLocalStorage("fl_goals",seedGoals);
  const[water,setWater]=useLocalStorage("fl_water",0);
  const[workoutLogs,setWorkoutLogs]=useLocalStorage("fl_workouts",[]);
  const[activeProgram,setActiveProgram]=useLocalStorage("fl_program",null);
  const[measureLogs,setMeasureLogs]=useLocalStorage("fl_measures",[]);
  const[savedMeals,setSavedMeals]=useLocalStorage("fl_saved_meals",[]);
  const[recentFoods,setRecentFoods]=useLocalStorage("fl_recent_foods",[]);
  const[onboarded,setOnboarded]=useLocalStorage("fl_onboarded",false);
  const[streakData,setStreakData]=useLocalStorage("fl_streak",{lastDate:"",count:0,longestCount:0});
  const[taskChecks,setTaskChecks]=useLocalStorage("fl_tasks",{date:"",logged:false,protein:false,water:false,sleep:false,workout:false});
  const[sleepHrs,setSleepHrs]=useLocalStorage("fl_sleep_hrs",null);
  const[modal,setModal]=useState(null);
  const[activeMealSlot,setActiveMealSlot]=useState(null);
  const[workoutSub,setWorkoutSub]=useState("log");
  const[coachSub,setCoachSub]=useState("chat");
  const[bodySub,setBodySub]=useState("weight");
  const[nutritionSub,setNutritionSub]=useState("log"); // log | recipes | calendar
  const[expandedRecipe,setExpandedRecipe]=useState(null);
  const[recipeCat,setRecipeCat]=useState("All");
  const nextId=useRef(Math.max(50,...[...meals,...weightLog,...workoutLogs,...measureLogs].map(x=>x.id||0))+1);
  const uid=()=>nextId.current++;

  const SLOTS=["Meal 1","Meal 2","Meal 3","Meal 4","Meal 5","Meal 6"];
  const slotted=Array.from({length:6},(_,i)=>meals.filter(m=>(m.slot??0)===i));
  const totals=meals.reduce((a,e)=>({calories:a.calories+r2(+e.calories),protein:a.protein+r2(+e.protein),carbs:a.carbs+r2(+e.carbs),fat:a.fat+r2(+e.fat)}),{calories:0,protein:0,carbs:0,fat:0});
  const T={calories:r2(totals.calories),protein:r2(totals.protein),carbs:r2(totals.carbs),fat:r2(totals.fat)};

  const today=new Date().toISOString().slice(0,10);

  // Auto-reset tasks each new day and update streak
  useEffect(()=>{
    if(taskChecks.date!==today){
      // If yesterday was logged, increment streak
      const yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);
      const newCount = taskChecks.date===yesterday ? streakData.count+1 : taskChecks.date ? 1 : streakData.count;
      const newLongest = Math.max(newCount, streakData.longestCount||0);
      if(taskChecks.logged) setStreakData({lastDate:taskChecks.date,count:newCount,longestCount:newLongest});
      setTaskChecks({date:today,logged:false,protein:false,water:false,sleep:false,workout:false});
    }
  },[today]);

  // Auto-check tasks based on current data
  useEffect(()=>{
    if(taskChecks.date!==today) return;
    const proteinDone = T.protein >= goals.protein;
    const waterDone   = water >= goals.waterGoal;
    const loggedDone  = meals.length > 0;
    const workoutDone = workoutLogs.some(w=>w.date===today);
    const allDone = proteinDone && waterDone && loggedDone && workoutDone && taskChecks.sleep;
    if(proteinDone!==taskChecks.protein||waterDone!==taskChecks.water||loggedDone!==taskChecks.logged||workoutDone!==taskChecks.workout||allDone!==taskChecks.allDone){
      setTaskChecks(p=>({...p,protein:proteinDone,water:waterDone,logged:loggedDone,workout:workoutDone,allDone}));
      // Update streak when all done for first time today
      if(allDone && !taskChecks.allDone){
        const newCount=streakData.count+1;
        setStreakData(p=>({...p,count:newCount,longestCount:Math.max(newCount,p.longestCount||0)}));
      }
    }
  },[T.protein,water,meals.length,workoutLogs,today,goals.protein,goals.waterGoal]);

  // Helper to add to recent foods
  const addRecentFood=(food)=>{
    setRecentFoods(prev=>{
      const filtered=prev.filter(f=>f.id!==food.id);
      return[{...food,lastUsed:Date.now()},...filtered].slice(0,20);
    });
  };

  const sw=[...weightLog].sort((a,b)=>a.date.localeCompare(b.date));
  const latest=sw[sw.length-1],first=sw[0];
  const lost=first&&latest?r1(first.weight-latest.weight):0;
  const toGoal=latest?r1(latest.weight-+goals.targetWeight):null;
  const totalG=+goals.startWeight-+goals.targetWeight;
  const wPct=totalG>0?Math.min((lost/totalG)*100,100):0;
  const daysLeft=goals.targetDate?Math.max(0,Math.ceil((new Date(goals.targetDate)-new Date())/86400000)):null;
  const calPct=Math.min(T.calories/goals.calories,1);
  const unit=goals.unit||"kg";
  const wu=goals.waterUnit||"ml";
  const mu=goals.measureUnit||"in";
  const liftUnit=goals.liftUnit||"lbs";
  const dw=kg=>toDispW(kg,unit);
  const latestM=measureLogs.length>0?[...measureLogs].sort((a,b)=>b.date.localeCompare(a.date))[0]:null;
  // Display measurements in chosen unit
  const dispM=cm=>mu==="in"?mToIn(cm):r1(cm);

  const coachCtx={calories:T.calories,calorieGoal:goals.calories,protein:T.protein,proteinGoal:goals.protein,carbs:T.carbs,carbGoal:goals.carbs,fat:T.fat,fatGoal:goals.fat,currentWeight:latest?dw(latest.weight):null,targetWeight:dw(goals.targetWeight),unit,lost:dw(lost),daysLeft,workoutCount:workoutLogs.length,activeProgram:activeProgram?PROGRAMS[activeProgram]?.label:null};

  const TABS=[{key:"nutrition",label:"FUEL"},{key:"workout",label:"TRAIN"},{key:"weight",label:"BODY"},{key:"coach",label:"COACH"}];

  return(
    <>
      <style>{`
        ${fonts}
        *{box-sizing:border-box;margin:0;padding:0}
        body{background:${C.bg};-webkit-tap-highlight-color:transparent}
        input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}
        input[type=range]{-webkit-appearance:none;height:4px;background:${C.border};border-radius:99px}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:${C.accent};cursor:pointer}
        @keyframes fadeSlide{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:none}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        ::-webkit-scrollbar{width:0}
        button,a{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
      `}</style>

      {/* ── LOGIN GATE ── */}
      {!currentUser && <LoginScreen onLogin={handleLogin}/>}

      <div style={{background:C.bg,minHeight:"100vh",maxWidth:480,margin:"0 auto",fontFamily:"DM Mono",paddingBottom:90}}>

        {/* Header */}
        <div style={{padding:"22px 20px 0",display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontFamily:"Bebas Neue",fontSize:34,color:C.text,letterSpacing:3,lineHeight:1}}>FUELLOG</div>
            <div style={{display:"flex",alignItems:"center",gap:6,marginTop:2}}>
              <div style={{color:C.muted,fontSize:10,letterSpacing:2}}>{new Date().toLocaleDateString("en-US",{weekday:"long",month:"short",day:"numeric"}).toUpperCase()}</div>
              {currentUser&&<div style={{background:isCoach?C.coach+"22":C.accent+"22",border:`1px solid ${isCoach?C.coach:C.accent}44`,borderRadius:6,padding:"1px 6px",fontSize:9,color:isCoach?C.coach:C.accent,letterSpacing:1}}>{isCoach?"COACH":"ATHLETE"}</div>}
            </div>
          </div>
          <div style={{display:"flex",gap:6,alignItems:"center"}}>
            {currentUser&&<div style={{fontFamily:"DM Mono",fontSize:10,color:C.muted}}>{currentUser.name}</div>}
            <button onClick={()=>setModal("goals")} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:10,padding:"8px 12px",color:C.muted,fontFamily:"DM Mono",fontSize:11,cursor:"pointer",letterSpacing:1}}>⚙</button>
            {currentUser&&<button onClick={handleLogout} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:10,padding:"8px 10px",color:C.muted,fontFamily:"DM Mono",fontSize:10,cursor:"pointer"}}>↪</button>}
          </div>
        </div>

        {/* Main Tabs */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",margin:"16px 20px 0",gap:6}}>
          {TABS.map(t=><button key={t.key} onClick={()=>setTab(t.key)} style={{padding:"10px 4px",borderRadius:10,border:"none",cursor:"pointer",background:tab===t.key?C.accent:C.card,color:tab===t.key?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:13,letterSpacing:1,transition:"all 0.2s"}}>{t.label}</button>)}
        </div>

        {/* ══ FUEL TAB ══ */}
        {tab==="nutrition"&&(
          <div style={{padding:"18px 20px 0"}}>
            {/* Fuel sub-tabs */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6,marginBottom:16}}>
              {[["log","📋 LOG"],["recipes","🍳 RECIPES"],["calendar","📅 CALENDAR"]].map(([k,l])=>(
                <button key={k} onClick={()=>setNutritionSub(k)} style={{padding:"9px 4px",borderRadius:10,border:"none",cursor:"pointer",background:nutritionSub===k?C.accent:C.card,color:nutritionSub===k?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:12,letterSpacing:1,transition:"all 0.2s"}}>{l}</button>
              ))}
            </div>

            {/* ── RECIPES SUB-TAB ── */}
            {nutritionSub==="recipes"&&(
              <div style={{paddingBottom:80}}>
                <div style={{display:"flex",gap:6,marginBottom:14,overflowX:"auto",paddingBottom:4}}>
                  {["All","Breakfast","Lunch","Dinner","Snack"].map(cat=>(
                    <button key={cat} onClick={()=>setRecipeCat(cat)} style={{padding:"6px 14px",borderRadius:20,border:"none",cursor:"pointer",background:recipeCat===cat?C.accent:C.card2,color:recipeCat===cat?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:13,letterSpacing:1,whiteSpace:"nowrap",transition:"all 0.15s"}}>{cat}</button>
                  ))}
                </div>
                {/* Custom saved recipes */}
                {savedMeals.length>0&&recipeCat==="All"&&(
                  <div style={{marginBottom:16}}>
                    <div style={{fontSize:10,color:C.accent,letterSpacing:2,marginBottom:8}}>⭐ YOUR SAVED MEALS</div>
                    <div style={{display:"flex",flexDirection:"column",gap:8}}>
                      {savedMeals.map((sm,i)=>(
                        <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:C.card,border:`1px solid ${C.accent}22`,borderRadius:12}}>
                          <span style={{fontSize:18}}>⭐</span>
                          <div style={{flex:1}}>
                            <div style={{fontFamily:"Bebas Neue",fontSize:16,color:C.text}}>{sm.name}</div>
                            <div style={{display:"flex",gap:8,marginTop:2}}><span style={{fontSize:10,color:C.calories}}>{sm.calories} kcal</span><span style={{fontSize:10,color:C.protein}}>{sm.protein}g P</span><span style={{fontSize:10,color:C.carbs}}>{sm.carbs}g C</span><span style={{fontSize:10,color:C.fat}}>{sm.fat}g F</span></div>
                          </div>
                          <button onClick={()=>{setMeals(p=>[...p,{...sm,id:uid(),slot:0,date:new Date().toISOString().slice(0,10)}]);setNutritionSub("log");}} style={{padding:"7px 12px",borderRadius:8,border:"none",background:C.accent,color:"#000",fontFamily:"Bebas Neue",fontSize:12,letterSpacing:1,cursor:"pointer"}}>ADD</button>
                          <button onClick={()=>setSavedMeals(p=>p.filter((_,j)=>j!==i))} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:14,padding:4}}>×</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:10}}>FUELLOG RECIPES</div>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {RECIPES.filter(r=>recipeCat==="All"||r.category===recipeCat).map(recipe=>(
                    <RecipeCard key={recipe.id} recipe={recipe} expanded={expandedRecipe===recipe.id} onToggle={()=>setExpandedRecipe(expandedRecipe===recipe.id?null:recipe.id)}
                      onUse={()=>{setMeals(p=>[...p,{id:uid(),name:recipe.name,calories:recipe.calories,protein:recipe.protein,carbs:recipe.carbs,fat:recipe.fat,photo:null,time:new Date().toTimeString().slice(0,5),slot:0,date:new Date().toISOString().slice(0,10)}]);setNutritionSub("log");}}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* ── CALENDAR SUB-TAB ── */}
            {nutritionSub==="calendar"&&(
              <div style={{paddingBottom:80}}>
                <CalendarView meals={meals.map(m=>({...m,date:m.date||new Date().toISOString().slice(0,10)}))} workoutLogs={workoutLogs} weightLog={weightLog}/>
              </div>
            )}

            {/* ── FOOD LOG SUB-TAB ── */}
            {nutritionSub==="log"&&(
            <div>
            {(()=>{
              const tasks=[
                {key:"logged",label:"Log a meal",icon:"🍽",auto:true},
                {key:"protein",label:`Hit protein goal (${goals.protein}g)`,icon:"💪",auto:true},
                {key:"water",label:"Hit water goal",icon:"💧",auto:true},
                {key:"workout",label:"Complete a workout",icon:"🏋️",auto:true},
                {key:"sleep",label:"Log 7+ hrs sleep",icon:"😴",auto:false},
              ];
              const completed=tasks.filter(t=>taskChecks[t.key]).length;
              const allDone=completed===tasks.length;
              return(
                <div style={{background:allDone?C.accent+"18":C.card,border:`1px solid ${allDone?C.accent+"55":C.border}`,borderRadius:14,padding:"14px 16px",marginBottom:14,transition:"all 0.3s"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                    <div>
                      <div style={{fontSize:10,color:C.muted,letterSpacing:2}}>TODAY'S TASKS</div>
                      <div style={{fontFamily:"Bebas Neue",fontSize:18,color:allDone?C.accent:C.text,lineHeight:1,marginTop:2}}>
                        {allDone?"ALL DONE! 🎉":`${completed} / ${tasks.length} COMPLETE`}
                      </div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontFamily:"Bebas Neue",fontSize:28,color:C.accent,lineHeight:1}}>{streakData.count}</div>
                      <div style={{fontSize:9,color:C.muted,letterSpacing:1}}>DAY STREAK 🔥</div>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div style={{height:4,background:C.border,borderRadius:99,overflow:"hidden",marginBottom:12}}>
                    <div style={{height:"100%",width:`${(completed/tasks.length)*100}%`,background:C.accent,borderRadius:99,transition:"width 0.5s ease"}}/>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",gap:6}}>
                    {tasks.map(t=>(
                      <div key={t.key} style={{display:"flex",alignItems:"center",gap:10,cursor:t.auto?"default":"pointer"}} onClick={()=>{if(!t.auto)setTaskChecks(p=>({...p,[t.key]:!p[t.key]}));}}>
                        <div style={{width:22,height:22,borderRadius:6,background:taskChecks[t.key]?C.accent:C.card2,border:`1.5px solid ${taskChecks[t.key]?C.accent:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all 0.2s"}}>
                          {taskChecks[t.key]&&<span style={{fontSize:12,color:"#000"}}>✓</span>}
                        </div>
                        <span style={{fontSize:11,color:taskChecks[t.key]?C.muted:C.text,textDecoration:taskChecks[t.key]?"line-through":"none",transition:"all 0.2s"}}>{t.icon} {t.label}</span>
                        {!t.auto&&!taskChecks[t.key]&&<span style={{fontSize:9,color:C.muted,marginLeft:"auto"}}>tap</span>}
                      </div>
                    ))}
                  </div>
                  {streakData.longestCount>0&&<div style={{marginTop:10,fontSize:9,color:C.muted,letterSpacing:1}}>LONGEST STREAK: {streakData.longestCount} DAYS</div>}
                </div>
              );
            })()}
            {/* Calorie bar */}
            <div style={{marginBottom:14}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{color:C.muted,fontSize:10,letterSpacing:2}}>DAILY CALORIES</span><span style={{color:C.accent,fontSize:12}}>{T.calories} <span style={{color:C.muted}}>/ {goals.calories}</span></span></div>
              <div style={{height:8,background:C.border,borderRadius:99,overflow:"hidden"}}><div style={{height:"100%",width:`${calPct*100}%`,background:calPct>0.9?C.danger:C.accent,borderRadius:99,transition:"width 0.6s ease"}}/></div>
              {calPct>0.9&&<div style={{color:C.danger,fontSize:10,marginTop:4,letterSpacing:1,animation:"pulse 1.4s infinite"}}>⚠ APPROACHING LIMIT</div>}
            </div>
            {/* Macro rings */}
            <div style={{padding:14,background:C.card,borderRadius:14,border:`1px solid ${C.border}`,display:"flex",justifyContent:"space-around",marginBottom:14}}>
              <Ring value={T.protein} goal={goals.protein} color={C.protein} label="Protein"/>
              <Ring value={T.carbs}   goal={goals.carbs}   color={C.carbs}   label="Carbs"/>
              <Ring value={T.fat}     goal={goals.fat}     color={C.fat}     label="Fat"/>
            </div>
            {/* Remaining banner */}
            {(()=>{
              const remP=r2(Math.max(0,goals.protein-T.protein));
              const remC=r2(Math.max(0,goals.carbs-T.carbs));
              const remF=r2(Math.max(0,goals.fat-T.fat));
              const filled=slotted.filter(s=>s.length>0).length;
              const left=Math.max(1,6-filled);
              return(
                <div style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px",marginBottom:14}}>
                  <div style={{fontSize:9,color:C.muted,letterSpacing:2,marginBottom:8}}>REMAINING · {left} MEAL{left!==1?"S":""} LEFT</div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6}}>
                    {[["PROTEIN",remP,C.protein],["CARBS",remC,C.carbs],["FAT",remF,C.fat]].map(([l,v,c])=>(
                      <div key={l} style={{textAlign:"center"}}>
                        <div style={{fontFamily:"Bebas Neue",fontSize:22,color:v===0?C.muted:c,lineHeight:1}}>{v}g</div>
                        <div style={{fontSize:9,color:C.muted,marginTop:2,letterSpacing:1}}>{l}</div>
                        {v>0&&<div style={{fontSize:9,color:c,opacity:0.7,marginTop:1}}>~{r2(v/left)}g/meal</div>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
            {/* Water tracker */}
            {(()=>{
              const waterPct=Math.min(water/goals.waterGoal,1);
              const wInfo=WATER_UNITS[wu];
              const dispC=wInfo.fromMl(water);
              const dispG=wInfo.fromMl(goals.waterGoal);
              const quickAdds={ml:[150,250,350,500],oz:[4,8,12,16],cups:[0.5,1,1.5,2],L:[0.25,0.5,0.75,1]}[wu];
              return(
                <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"14px 16px",marginBottom:16}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <span style={{fontSize:18}}>💧</span>
                      <div>
                        <div style={{fontSize:10,color:C.muted,letterSpacing:2}}>WATER INTAKE</div>
                        <div style={{fontFamily:"Bebas Neue",fontSize:20,color:C.water,lineHeight:1}}>
                          {dispC} <span style={{fontSize:13}}>{wInfo.lbl}</span>
                          <span style={{fontSize:13,color:C.muted}}> / {dispG} {wInfo.lbl}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:4}}>
                      {Object.entries(WATER_UNITS).map(([key,info])=><button key={key} onClick={()=>setGoals(g=>({...g,waterUnit:key}))} style={{padding:"4px 7px",borderRadius:6,border:"none",cursor:"pointer",background:wu===key?C.water:"#0ea5e911",color:wu===key?"#000":C.water,fontFamily:"DM Mono",fontSize:9,transition:"all 0.15s"}}>{info.lbl}</button>)}
                    </div>
                  </div>
                  <div style={{height:6,background:C.border,borderRadius:99,overflow:"hidden",marginBottom:10}}><div style={{height:"100%",width:`${waterPct*100}%`,background:"linear-gradient(90deg,#0ea5e9,#38bdf8)",borderRadius:99,transition:"width 0.4s ease"}}/></div>
                  {/* Custom numeric input + quick adds */}
                  <div style={{display:"flex",gap:6,marginBottom:8,alignItems:"center"}}>
                    <div style={{display:"flex",alignItems:"center",gap:4,background:"#0d0d0d",border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 10px",flex:"0 0 auto"}}>
                      <input type="number" min="0" step="any" value={dispC} onChange={e=>{const ml=wInfo.toMl(+e.target.value);setWater(Math.max(0,ml));}} style={{width:56,background:"none",border:"none",color:C.water,fontFamily:"Bebas Neue",fontSize:16,outline:"none",colorScheme:"dark",textAlign:"center"}}/>
                      <span style={{fontSize:10,color:C.muted}}>{wInfo.lbl}</span>
                      <button onClick={()=>setWater(0)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:14,padding:"0 2px",lineHeight:1}}>↺</button>
                    </div>
                    <div style={{display:"flex",gap:4,flex:1,flexWrap:"wrap"}}>
                      {quickAdds.map(amt=><button key={amt} onClick={()=>setWater(w=>Math.max(0,Math.min(w+wInfo.toMl(amt),goals.waterGoal*1.5)))} style={{flex:1,minWidth:36,padding:"8px 4px",borderRadius:8,border:`1px solid #0ea5e933`,background:"#0ea5e911",color:C.water,fontFamily:"DM Mono",fontSize:11,cursor:"pointer"}}>+{amt}</button>)}
                    </div>
                  </div>
                  {waterPct>=1&&<div style={{color:C.water,fontSize:10,marginTop:4,letterSpacing:1}}>✓ DAILY GOAL REACHED</div>}
                </div>
              );
            })()}
            {/* Meal slots */}
            <div style={{display:"flex",flexDirection:"column",gap:10,paddingBottom:80}}>
              {slotted.map((slotMeals,si)=>{
                const stRaw=slotMeals.reduce((a,m)=>({calories:a.calories+ +m.calories,protein:a.protein+ +m.protein,carbs:a.carbs+ +m.carbs,fat:a.fat+ +m.fat}),{calories:0,protein:0,carbs:0,fat:0});
                const st={calories:r2(stRaw.calories),protein:r2(stRaw.protein),carbs:r2(stRaw.carbs),fat:r2(stRaw.fat)};
                const rtRaw=slotted.slice(0,si+1).reduce((a,s)=>s.reduce((b,m)=>({calories:b.calories+ +m.calories,protein:b.protein+ +m.protein,carbs:b.carbs+ +m.carbs,fat:b.fat+ +m.fat}),a),{calories:0,protein:0,carbs:0,fat:0});
                const rem={protein:r2(Math.max(0,goals.protein-rtRaw.protein)),carbs:r2(Math.max(0,goals.carbs-rtRaw.carbs)),fat:r2(Math.max(0,goals.fat-rtRaw.fat))};
                const sR=5-si,isEmpty=slotMeals.length===0,isOpen=activeMealSlot===si;
                return(
                  <div key={si} style={{background:C.card,border:`1px solid ${isOpen?C.accent:C.border}`,borderRadius:14,overflow:"hidden",transition:"border-color 0.2s"}}>
                    <div onClick={()=>setActiveMealSlot(isOpen?null:si)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 14px",cursor:"pointer",WebkitTapHighlightColor:"transparent"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{width:28,height:28,borderRadius:8,background:isEmpty?C.card2:C.accent+"22",border:`1px solid ${isEmpty?C.border:C.accent+"55"}`,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Bebas Neue",fontSize:14,color:isEmpty?C.muted:C.accent,flexShrink:0}}>{si+1}</div>
                        <div>
                          <div style={{fontFamily:"Bebas Neue",fontSize:16,color:isEmpty?C.muted:C.text,letterSpacing:1}}>{SLOTS[si]}</div>
                          {!isEmpty&&<div style={{display:"flex",gap:8,marginTop:1}}><span style={{fontSize:10,color:C.calories}}>{st.calories} kcal</span><span style={{fontSize:10,color:C.protein}}>{st.protein}g P</span><span style={{fontSize:10,color:C.carbs}}>{st.carbs}g C</span><span style={{fontSize:10,color:C.fat}}>{st.fat}g F</span></div>}
                          {isEmpty&&<div style={{fontSize:10,color:C.muted,marginTop:1}}>empty · tap to add</div>}
                        </div>
                      </div>
                      <div style={{width:28,height:28,borderRadius:8,background:C.card2,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,fontSize:18,flexShrink:0,transform:isOpen?"rotate(90deg)":"none",transition:"transform 0.2s"}}>›</div>
                    </div>
                    {isOpen&&(
                      <div style={{borderTop:`1px solid ${C.border}`}}>
                        {slotMeals.map(m=>(
                          <div key={m.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderBottom:`1px solid ${C.border}`}}>
                            {m.photo?<img src={m.photo} alt="" style={{width:40,height:40,borderRadius:7,objectFit:"cover",flexShrink:0}}/>:<div style={{width:40,height:40,borderRadius:7,background:C.card2,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,fontSize:16,flexShrink:0}}>🍽</div>}
                            <div style={{flex:1,minWidth:0}}>
                              <div style={{fontFamily:"Bebas Neue",fontSize:15,color:C.text,letterSpacing:0.5,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.name}</div>
                              <div style={{display:"flex",gap:8,marginTop:2}}>{[["KCAL",m.calories,C.calories],["P",`${m.protein}g`,C.protein],["C",`${m.carbs}g`,C.carbs],["F",`${m.fat}g`,C.fat]].map(([l,v,c])=><span key={l} style={{fontSize:10}}><span style={{color:C.muted}}>{l} </span><span style={{color:c}}>{v}</span></span>)}</div>
                            </div>
                            <button onClick={()=>setMeals(p=>p.filter(x=>x.id!==m.id))} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,cursor:"pointer",fontSize:16,flexShrink:0}}>×</button>
                          </div>
                        ))}
                        {slotMeals.length>0&&(
                          <>
                            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 14px",background:C.card2}}>
                              <span style={{fontSize:9,color:C.muted,letterSpacing:2}}>MEAL TOTAL</span>
                              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                                <div style={{display:"flex",gap:8}}>{[["KCAL",st.calories,C.calories],["P",`${st.protein}g`,C.protein],["C",`${st.carbs}g`,C.carbs],["F",`${st.fat}g`,C.fat]].map(([l,v,c])=><span key={l} style={{fontSize:11}}><span style={{color:C.muted,fontSize:9}}>{l} </span><span style={{color:c,fontWeight:500}}>{v}</span></span>)}</div>
                                <button onClick={()=>{const sm={name:`${SLOTS[si]} (${new Date().toLocaleDateString("en-US",{month:"short",day:"numeric"})})`,calories:st.calories,protein:st.protein,carbs:st.carbs,fat:st.fat,time:new Date().toTimeString().slice(0,5)};setSavedMeals(p=>[sm,...p.filter(s=>s.name!==sm.name)].slice(0,20));}} style={{padding:"4px 8px",borderRadius:6,border:`1px solid ${C.accent}44`,background:"none",color:C.accent,fontFamily:"DM Mono",fontSize:9,cursor:"pointer",whiteSpace:"nowrap"}}>⭐ SAVE</button>
                              </div>
                            </div>
                            {sR>0&&(
                              <div style={{padding:"10px 14px",background:"#0a0a0a"}}>
                                <div style={{fontSize:9,color:C.muted,letterSpacing:2,marginBottom:6}}>STILL NEEDED · {sR} MEAL{sR!==1?"S":""} LEFT</div>
                                <div style={{display:"flex",gap:8}}>
                                  {[["PROTEIN",rem.protein,C.protein],["CARBS",rem.carbs,C.carbs],["FAT",rem.fat,C.fat]].map(([l,v,c])=>(
                                    <div key={l} style={{flex:1,background:C.card2,borderRadius:8,padding:"8px 6px",textAlign:"center"}}>
                                      <div style={{fontFamily:"Bebas Neue",fontSize:18,color:v===0?C.muted:c,lineHeight:1}}>{v}g</div>
                                      <div style={{fontSize:8,color:C.muted,marginTop:2,letterSpacing:1}}>{l}</div>
                                      {v>0&&<div style={{fontSize:8,color:c,opacity:0.7,marginTop:1}}>~{r2(v/sR)}g/meal</div>}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            {sR===0&&<div style={{padding:"8px 14px",background:"#0a0a0a",fontSize:10,color:C.accent,letterSpacing:1}}>✓ LAST MEAL OF THE DAY</div>}
                          </>
                        )}
                        <div style={{padding:"10px 14px"}}>
                          <button onClick={()=>setModal({type:"meal",slot:si})} style={{width:"100%",padding:"12px",borderRadius:10,border:`1px dashed ${C.accent}55`,background:"none",color:C.accent,fontFamily:"Bebas Neue",fontSize:15,letterSpacing:2,cursor:"pointer"}}>+ ADD FOOD TO {SLOTS[si].toUpperCase()}</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            </div>
            )}
          </div>
        )}

        {/* ══ TRAIN TAB ══ */}
        {tab==="workout"&&(
          <div style={{padding:"18px 20px 0",paddingBottom:90}}>
            <div style={{display:"flex",gap:8,marginBottom:16}}>
              {[["log","📋 MY WORKOUTS"],["programs","🏋️ PROGRAMS"]].map(([k,l])=><button key={k} onClick={()=>setWorkoutSub(k)} style={{flex:1,padding:"10px",borderRadius:10,border:"none",cursor:"pointer",background:workoutSub===k?C.orange:C.card,color:workoutSub===k?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:15,letterSpacing:1.5,transition:"all 0.2s"}}>{l}</button>)}
            </div>
            {workoutSub==="log"&&(
              <div>
                {activeProgram&&(
                  <div style={{background:`${PROGRAMS[activeProgram].color}18`,border:`1px solid ${PROGRAMS[activeProgram].color}44`,borderRadius:12,padding:"12px 14px",marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div><div style={{fontSize:9,color:C.muted,letterSpacing:2}}>ACTIVE PROGRAM</div><div style={{fontFamily:"Bebas Neue",fontSize:18,color:PROGRAMS[activeProgram].color,letterSpacing:1}}>{PROGRAMS[activeProgram].label} — {PROGRAMS[activeProgram].days}×/week</div></div>
                    <button onClick={()=>setWorkoutSub("programs")} style={{background:"none",border:`1px solid ${PROGRAMS[activeProgram].color}55`,borderRadius:8,padding:"6px 10px",color:PROGRAMS[activeProgram].color,fontFamily:"DM Mono",fontSize:10,cursor:"pointer"}}>VIEW</button>
                  </div>
                )}
                {workoutLogs.length===0?(
                  <div style={{textAlign:"center",padding:"40px 0",color:C.muted}}>
                    <div style={{fontSize:38}}>🏋️</div>
                    <div style={{fontFamily:"Bebas Neue",fontSize:18,letterSpacing:2,marginTop:8,color:C.text}}>NO WORKOUTS YET</div>
                    <div style={{fontSize:11,marginTop:4}}>tap + to log a session</div>
                  </div>
                ):(
                  <div style={{display:"flex",flexDirection:"column",gap:10}}>
                    {[...workoutLogs].reverse().map(s=>(
                      <div key={s.id} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,overflow:"hidden",animation:"fadeSlide 0.3s ease"}}>
                        <div style={{padding:"12px 14px",display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                          <div>
                            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                              <span style={{background:C.orange+"22",color:C.orange,borderRadius:6,padding:"2px 8px",fontFamily:"DM Mono",fontSize:10}}>{s.type}</span>
                              <span style={{fontSize:10,color:C.muted}}>{s.date}{s.duration?` · ${s.duration}min`:""}</span>
                            </div>
                            <div style={{fontFamily:"Bebas Neue",fontSize:20,color:C.text,letterSpacing:1}}>{s.name}</div>
                            {s.notes&&<div style={{fontSize:10,color:C.muted,marginTop:2}}>{s.notes}</div>}
                          </div>
                          <button onClick={()=>setWorkoutLogs(p=>p.filter(w=>w.id!==s.id))} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,cursor:"pointer",fontSize:16,flexShrink:0}}>×</button>
                        </div>
                        {s.exercises&&s.exercises.length>0&&(
                          <div style={{borderTop:`1px solid ${C.border}`}}>
                            <div style={{display:"grid",gridTemplateColumns:"1fr 50px 50px 70px",gap:4,padding:"6px 14px",background:C.card2}}>{["EXERCISE","SETS","REPS","WEIGHT"].map(h=><span key={h} style={{fontSize:8,color:C.muted,letterSpacing:1}}>{h}</span>)}</div>
                            {s.exercises.map((ex,i)=>(
                              <div key={i} style={{display:"grid",gridTemplateColumns:"1fr 50px 50px 70px",gap:4,padding:"8px 14px",borderTop:`1px solid ${C.border}`,alignItems:"center"}}>
                                <span style={{fontFamily:"DM Mono",fontSize:12,color:C.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{ex.name}</span>
                                <span style={{fontFamily:"Bebas Neue",fontSize:14,color:C.protein,textAlign:"center"}}>{ex.sets}</span>
                                <span style={{fontFamily:"Bebas Neue",fontSize:14,color:C.carbs,textAlign:"center"}}>{ex.reps}</span>
                                <span style={{fontFamily:"Bebas Neue",fontSize:13,color:C.fat,textAlign:"center"}}>{ex.weight?`${ex.weight} ${ex.weightUnit||liftUnit}`:"—"}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {workoutSub==="programs"&&(
              <div style={{display:"flex",flexDirection:"column",gap:12}}>
                {Object.entries(PROGRAMS).map(([key,prog])=>(
                  <ProgramCard key={key} prog={prog} isActive={activeProgram===key} onToggle={()=>setActiveProgram(activeProgram===key?null:key)} onLogDay={(day)=>setModal({type:"workout",prefill:{name:day.day,workoutType:"Strength",exercises:day.exercises.map(e=>({name:e.name,sets:e.sets,reps:e.reps,weight:"",weightUnit:liftUnit}))}})}/>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══ BODY TAB ══ */}
        {tab==="weight"&&(
          <div style={{padding:"18px 20px 0",paddingBottom:90}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:6,marginBottom:16}}>
              {[["weight","⚖️ WEIGHT"],["measurements","📏 BODY"],["timeline","📸 TIMELINE"],["progress","🏆 PROGRESS"]].map(([k,l])=><button key={k} onClick={()=>setBodySub(k)} style={{padding:"8px 4px",borderRadius:10,border:"none",cursor:"pointer",background:bodySub===k?C.purple:C.card,color:bodySub===k?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:11,letterSpacing:0.5,transition:"all 0.2s"}}>{l}</button>)}
            </div>
            {/* Weight sub */}
            {bodySub==="weight"&&(
              <div>
                <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:18,marginBottom:16}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                    <div><div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:4}}>CURRENT WEIGHT</div><div style={{fontFamily:"Bebas Neue",fontSize:40,color:C.text,lineHeight:1}}>{latest?dw(latest.weight):"—"}<span style={{fontSize:18,color:C.muted,marginLeft:4}}>{unit}</span></div></div>
                    <div style={{textAlign:"right"}}><div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:4}}>TARGET</div><div style={{fontFamily:"Bebas Neue",fontSize:28,color:C.accent}}>{dw(goals.targetWeight)} {unit}</div>{daysLeft!==null&&<div style={{fontSize:10,color:C.muted}}>{daysLeft} days left</div>}</div>
                  </div>
                  <div style={{marginBottom:10}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontSize:10,color:C.muted,letterSpacing:2}}>PROGRESS TO GOAL</span><span style={{fontSize:11,color:C.purple}}>{wPct.toFixed(0)}%</span></div>
                    <div style={{height:8,background:C.border,borderRadius:99,overflow:"hidden"}}><div style={{height:"100%",width:`${wPct}%`,background:`linear-gradient(90deg,${C.purple},${C.accent})`,borderRadius:99,transition:"width 0.8s ease"}}/></div>
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    <div style={{flex:1,background:C.card2,borderRadius:10,padding:"10px 12px"}}><div style={{fontSize:9,color:C.muted,letterSpacing:1}}>LOST SO FAR</div><div style={{fontFamily:"Bebas Neue",fontSize:20,color:C.protein}}>{lost>0?`-${dw(lost)}`:0} {unit}</div></div>
                    <div style={{flex:1,background:C.card2,borderRadius:10,padding:"10px 12px"}}><div style={{fontSize:9,color:C.muted,letterSpacing:1}}>TO GO</div><div style={{fontFamily:"Bebas Neue",fontSize:20,color:toGoal>0?C.carbs:C.protein}}>{toGoal!==null?(toGoal>0?`${dw(toGoal)} ${unit}`:"REACHED! 🎉"):"—"}</div></div>
                  </div>
                </div>
                {sw.length>=2&&<div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"16px 16px 14px",marginBottom:16,overflowX:"auto"}}><div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:12}}>WEIGHT HISTORY ({unit})</div><Spark data={sw} goal={+goals.targetWeight} unit={unit}/></div>}
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {[...sw].reverse().map(e=>(
                    <div key={e.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:C.card,border:`1px solid ${C.border}`,borderRadius:12}}>
                      {e.photo?<img src={e.photo} alt="" style={{width:46,height:46,borderRadius:8,objectFit:"cover",flexShrink:0}}/>:<div style={{width:46,height:46,borderRadius:8,background:C.card2,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,fontSize:16,flexShrink:0}}>⚖️</div>}
                      <div style={{flex:1}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}><span style={{fontFamily:"Bebas Neue",fontSize:20,color:C.text}}>{dw(e.weight)} <span style={{fontSize:12,color:C.muted}}>{unit}</span></span><span style={{fontSize:10,color:C.muted}}>{e.date}</span></div>
                        {e.note&&<div style={{fontSize:10,color:C.muted,marginTop:2}}>{e.note}</div>}
                      </div>
                      <button onClick={()=>setWeightLog(p=>p.filter(w=>w.id!==e.id))} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:8,width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,cursor:"pointer",fontSize:16,flexShrink:0}}>×</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Measurements sub */}
            {bodySub==="measurements"&&(
              <div>
                {latestM&&(
                  <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"14px 16px",marginBottom:16}}>
                    <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:12}}>LATEST · {latestM.date} · in {mu}</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
                      {MEASURE_FIELDS.filter(({key})=>latestM[key]).map(({key,label})=>(
                        <div key={key} style={{background:C.card2,borderRadius:10,padding:"10px 8px",textAlign:"center"}}>
                          <div style={{fontFamily:"Bebas Neue",fontSize:22,color:C.teal,lineHeight:1}}>{dispM(latestM[key])}</div>
                          <div style={{fontSize:9,color:C.muted,marginTop:2}}>{label.toUpperCase()}</div>
                          <div style={{fontSize:8,color:C.muted}}>{mu}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {measureLogs.length===0&&<div style={{textAlign:"center",padding:"36px 0",color:C.muted}}><div style={{fontSize:34}}>📏</div><div style={{fontFamily:"Bebas Neue",fontSize:18,letterSpacing:2,marginTop:8,color:C.text}}>NO MEASUREMENTS YET</div><div style={{fontSize:11,marginTop:4}}>tap + to log body measurements</div></div>}
                {measureLogs.length>1&&(()=>{
                  const firstM=[...measureLogs].sort((a,b)=>a.date.localeCompare(b.date))[0];
                  const changes=MEASURE_FIELDS.filter(({key})=>latestM?.[key]&&firstM[key]);
                  if(!changes.length)return null;
                  return(
                    <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"14px 16px",marginBottom:16}}>
                      <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:12}}>CHANGES (FIRST → LATEST) · {mu}</div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                        {changes.map(({key,label})=>{const diff=r1(dispM(latestM[key]||0)-dispM(firstM[key]));return(<div key={key} style={{textAlign:"center"}}><div style={{fontFamily:"Bebas Neue",fontSize:18,color:diff<0?C.protein:diff>0?C.danger:C.muted,lineHeight:1}}>{diff>0?"+":""}{diff} {mu}</div><div style={{fontSize:9,color:C.muted,marginTop:2}}>{label}</div></div>);})}
                      </div>
                    </div>
                  );
                })()}
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  {[...measureLogs].sort((a,b)=>b.date.localeCompare(a.date)).map(log=>(
                    <div key={log.id} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><span style={{fontFamily:"Bebas Neue",fontSize:16,color:C.teal,letterSpacing:1}}>{log.date}</span><button onClick={()=>setMeasureLogs(p=>p.filter(m=>m.id!==log.id))} style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:6,width:28,height:28,display:"flex",alignItems:"center",justifyContent:"center",color:C.muted,cursor:"pointer",fontSize:13}}>×</button></div>
                      <div style={{display:"flex",flexWrap:"wrap",gap:10}}>{MEASURE_FIELDS.filter(({key})=>log[key]).map(({key,label})=><span key={key} style={{fontSize:10}}><span style={{color:C.muted}}>{label} </span><span style={{color:C.teal,fontWeight:500}}>{dispM(log[key])}{mu}</span></span>)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Timeline sub */}
            {bodySub==="timeline"&&(
              <div>
                <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:16}}>TRANSFORMATION TIMELINE</div>
                {sw.length===0?<div style={{textAlign:"center",padding:"40px 0",color:C.muted}}><div style={{fontSize:34}}>📸</div><div style={{fontFamily:"Bebas Neue",fontSize:18,letterSpacing:2,marginTop:8,color:C.text}}>NO ENTRIES YET</div></div>:(
                  <div style={{position:"relative",paddingLeft:16}}>
                    {sw.length>0&&<div style={{position:"absolute",left:20,top:20,bottom:20,width:2,background:`linear-gradient(to bottom,${C.purple},${C.accent}33)`,borderRadius:2}}/>}
                    <div style={{display:"flex",flexDirection:"column",gap:0}}>
                      {[...sw].reverse().map((entry,idx)=>{
                        const prev=idx<sw.length-1?[...sw].reverse()[idx+1]:null;
                        const delta=prev?r1(entry.weight-prev.weight):null;
                        const isLatest=idx===0,isFirst=idx===sw.length-1;
                        return(
                          <div key={entry.id} style={{display:"flex",gap:16,alignItems:"flex-start",paddingBottom:24,animation:"fadeSlide 0.3s ease"}}>
                            <div style={{position:"relative",flexShrink:0,marginTop:8}}><div style={{width:10,height:10,borderRadius:"50%",background:isLatest?C.accent:isFirst?C.purple:C.border,border:`2px solid ${isLatest?C.accent:isFirst?C.purple:C.muted}`,position:"relative",zIndex:1}}/></div>
                            <div style={{flex:1,background:C.card,border:`1px solid ${isLatest?C.accent+"55":C.border}`,borderRadius:12,overflow:"hidden"}}>
                              <div style={{padding:"10px 14px",display:"flex",justifyContent:"space-between",alignItems:"center",background:isLatest?C.accent+"0a":"none"}}>
                                <div><div style={{fontSize:10,color:C.muted,letterSpacing:1}}>{entry.date}{isLatest?" · LATEST":isFirst?" · START":""}</div><div style={{fontFamily:"Bebas Neue",fontSize:24,color:isLatest?C.accent:C.text,lineHeight:1,marginTop:2}}>{dw(entry.weight)} {unit}</div></div>
                                {delta!==null&&<div style={{textAlign:"right"}}><div style={{fontFamily:"Bebas Neue",fontSize:18,color:delta<0?C.protein:C.danger}}>{delta>0?"+":""}{dw(Math.abs(delta))} {unit}</div><div style={{fontSize:9,color:C.muted}}>since prev</div></div>}
                              </div>
                              {entry.photo&&<img src={entry.photo} alt="" style={{width:"100%",maxHeight:220,objectFit:"cover",display:"block"}}/>}
                              {entry.note&&<div style={{padding:"8px 14px",fontSize:11,color:C.muted,fontStyle:"italic",borderTop:`1px solid ${C.border}`}}>"{entry.note}"</div>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
            {/* Progress sub */}
            {bodySub==="progress"&&(()=>{
              const photos=sw.filter(e=>e.photo);
              const f2=photos[0],l2=photos[photos.length-1];
              return(
                <div>
                  {photos.length>=2?(
                    <div style={{marginBottom:18}}>
                      <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:10}}>BEFORE & AFTER</div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                        {[["BEFORE",f2],["LATEST",l2]].map(([lbl,e])=>(
                          <div key={lbl} style={{borderRadius:12,overflow:"hidden",position:"relative",aspectRatio:"3/4",background:C.card}}>
                            <img src={e.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                            <div style={{position:"absolute",inset:0,background:"linear-gradient(transparent 50%,rgba(0,0,0,0.9))"}}/>
                            <div style={{position:"absolute",top:10,left:10,background:(lbl==="BEFORE"?C.muted:C.accent)+"33",color:lbl==="BEFORE"?C.muted:C.accent,borderRadius:20,padding:"2px 10px",fontFamily:"DM Mono",fontSize:10}}>{lbl}</div>
                            <div style={{position:"absolute",bottom:10,left:12}}><div style={{fontFamily:"Bebas Neue",fontSize:22,color:C.text,lineHeight:1}}>{dw(e.weight)} {unit}</div><div style={{fontSize:9,color:C.muted}}>{e.date}</div></div>
                          </div>
                        ))}
                      </div>
                      {lost>0&&<div style={{marginTop:12,background:`linear-gradient(135deg,${C.purple}22,${C.accent}22)`,border:`1px solid ${C.purple}44`,borderRadius:12,padding:"14px 16px",textAlign:"center"}}><div style={{fontFamily:"Bebas Neue",fontSize:32,color:C.accent,letterSpacing:2}}>{dw(lost)} {unit.toUpperCase()} LOST</div><div style={{fontSize:10,color:C.muted,letterSpacing:2}}>TOTAL TRANSFORMATION</div></div>}
                    </div>
                  ):(
                    <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"32px 20px",textAlign:"center",marginBottom:18,color:C.muted}}><div style={{fontSize:36}}>🤳</div><div style={{fontFamily:"Bebas Neue",fontSize:18,letterSpacing:2,marginTop:8,color:C.text}}>NO PHOTOS YET</div><div style={{fontSize:11,marginTop:6}}>add photos when logging weight</div></div>
                  )}
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                    {[["WEIGH-INS",weightLog.length,C.purple],["WORKOUTS",workoutLogs.length,C.orange],["DAYS LEFT",daysLeft??"—",C.accent]].map(([l,v,c])=>(
                      <div key={l} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 10px",textAlign:"center"}}><div style={{fontFamily:"Bebas Neue",fontSize:26,color:c}}>{v}</div><div style={{fontSize:9,color:C.muted,letterSpacing:1}}>{l}</div></div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ══ COACH TAB ══ */}
        {tab==="coach"&&(
          <div style={{padding:"18px 20px 0",height:"calc(100vh - 130px)",display:"flex",flexDirection:"column"}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:6,marginBottom:16}}>
              {[["chat","🤖 COACH"],["tips","💡 FORM"],["contact","👤 HUMAN"],["questionnaire","📋 FORMS"]].map(([k,l])=>(
                <button key={k} onClick={()=>setCoachSub(k)} style={{padding:"8px 4px",borderRadius:10,border:"none",cursor:"pointer",background:coachSub===k?C.coach:C.card,color:coachSub===k?"#000":C.muted,fontFamily:"Bebas Neue",fontSize:10,letterSpacing:0.5,transition:"all 0.2s"}}>{l}</button>
              ))}
            </div>
            {coachSub==="chat"&&<div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}><CoachChat context={coachCtx}/></div>}
            {coachSub==="tips"&&(
              <div style={{flex:1,overflowY:"auto"}}>
                <div style={{fontSize:10,color:C.muted,letterSpacing:2,marginBottom:14}}>EXERCISE FORM GUIDES</div>
                <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
                  {Object.entries(EXERCISE_TIPS).map(([ex,tip])=><TipCard key={ex} exercise={ex} tip={tip}/>)}
                </div>
                <div style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px"}}>
                  <div style={{fontFamily:"Bebas Neue",fontSize:16,color:C.coach,letterSpacing:1,marginBottom:8}}>GENERAL PRINCIPLES</div>
                  {["Warm up 5–10 min before lifting","Progressive overload: add weight or reps each week","Rest 1–2 days between training same muscle","Compound lifts first, isolation after","Track your lifts — what gets measured gets improved"].map((t,i)=>(
                    <div key={i} style={{display:"flex",gap:10,marginBottom:6,alignItems:"flex-start"}}><span style={{color:C.coach,flexShrink:0}}>▸</span><span style={{fontSize:11,color:C.muted,lineHeight:1.5}}>{t}</span></div>
                  ))}
                </div>
              </div>
            )}
            {coachSub==="contact"&&(
              <div style={{flex:1,overflowY:"auto"}}>
                <div style={{background:`linear-gradient(135deg,${C.coach}22,${C.purple}22)`,border:`1px solid ${C.coach}44`,borderRadius:16,padding:"20px 18px",marginBottom:16,textAlign:"center"}}>
                  <div style={{width:64,height:64,borderRadius:32,background:C.coach+"33",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,margin:"0 auto 12px"}}>👤</div>
                  <div style={{fontFamily:"Bebas Neue",fontSize:24,color:C.coach,letterSpacing:2,marginBottom:4}}>WORK WITH A COACH</div>
                  <div style={{fontSize:11,color:C.muted,lineHeight:1.6}}>Get personalised programming, check-ins, and accountability from a certified trainer.</div>
                </div>
                {[{name:"Online Coaching",desc:"Weekly check-ins, custom plan, form reviews via video",icon:"💻",cta:"ENQUIRE"},{name:"In-Person Training",desc:"1-on-1 sessions at your local gym, hands-on coaching",icon:"🏋️",cta:"FIND COACH"},{name:"Nutrition Coaching",desc:"Personalised meal planning, macro targets, supplement guidance",icon:"🥗",cta:"GET STARTED"}].map(({name,desc,icon,cta})=>(
                  <div key={name} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,padding:"16px",marginBottom:12}}>
                    <div style={{display:"flex",gap:12,marginBottom:10}}>
                      <div style={{width:44,height:44,borderRadius:10,background:C.card2,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>{icon}</div>
                      <div><div style={{fontFamily:"Bebas Neue",fontSize:18,color:C.text,letterSpacing:1}}>{name}</div><div style={{fontSize:11,color:C.muted,marginTop:2,lineHeight:1.4}}>{desc}</div></div>
                    </div>
                    <button style={{width:"100%",padding:"10px",borderRadius:10,border:`1px solid ${C.coach}55`,background:"none",color:C.coach,fontFamily:"Bebas Neue",fontSize:16,letterSpacing:2,cursor:"pointer"}}>{cta}</button>
                  </div>
                ))}
                <div style={{background:C.card2,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px"}}>
                  <div style={{fontFamily:"Bebas Neue",fontSize:14,color:C.muted,letterSpacing:1,marginBottom:8}}>YOUR STATS TO SHARE</div>
                  <div style={{fontSize:11,color:C.muted,lineHeight:1.7}}>Weight: <strong style={{color:C.text}}>{latest?`${dw(latest.weight)} ${unit}`:"-"}</strong> · Target: <strong style={{color:C.text}}>{dw(goals.targetWeight)} {unit}</strong> · Calories: <strong style={{color:C.text}}>{goals.calories} kcal</strong> · Program: <strong style={{color:C.text}}>{activeProgram?PROGRAMS[activeProgram].label:"None"}</strong></div>
                </div>
              </div>
            )}
            {coachSub==="questionnaire"&&(
              isCoach ? <QuestionnaireView/> : (
                <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"40px 20px",textAlign:"center"}}>
                  <div style={{fontSize:44,marginBottom:16}}>🔒</div>
                  <div style={{fontFamily:"Bebas Neue",fontSize:24,color:C.text,letterSpacing:2,marginBottom:8}}>COACHES ONLY</div>
                  <div style={{fontSize:11,color:C.muted,lineHeight:1.8,marginBottom:20}}>The questionnaire builder is reserved for verified coaches. Create a coach account to access intake forms, check-in templates, and custom questionnaires.</div>
                  <div style={{background:C.coach+"15",border:`1px solid ${C.coach}33`,borderRadius:12,padding:"14px 16px",fontSize:11,color:C.muted,lineHeight:1.7}}>
                    To become a coach, sign out and create a new account selecting <strong style={{color:C.coach}}>COACH</strong> as your role.
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {/* FAB */}
        <div style={{position:"fixed",bottom:22,left:"50%",transform:"translateX(-50%)",display:"flex",gap:10,zIndex:50}}>
          {tab==="nutrition"&&<button onClick={()=>setModal({type:"meal",slot:activeMealSlot??0})} style={{height:52,paddingInline:24,borderRadius:26,background:C.accent,border:"none",cursor:"pointer",fontFamily:"Bebas Neue",fontSize:17,color:"#000",letterSpacing:2,boxShadow:`0 0 22px ${C.accent}55`}}>+ LOG MEAL</button>}
          {tab==="workout"&&workoutSub==="log"&&<button onClick={()=>setModal({type:"workout"})} style={{height:52,paddingInline:24,borderRadius:26,background:C.orange,border:"none",cursor:"pointer",fontFamily:"Bebas Neue",fontSize:17,color:"#000",letterSpacing:2,boxShadow:`0 0 22px ${C.orange}55`}}>+ LOG WORKOUT</button>}
          {tab==="weight"&&(bodySub==="weight"||bodySub==="timeline"||bodySub==="progress")&&<button onClick={()=>setModal("weight")} style={{height:52,paddingInline:24,borderRadius:26,background:C.purple,border:"none",cursor:"pointer",fontFamily:"Bebas Neue",fontSize:17,color:"#000",letterSpacing:2,boxShadow:`0 0 22px ${C.purple}55`}}>+ LOG WEIGHT</button>}
          {tab==="weight"&&bodySub==="measurements"&&<button onClick={()=>setModal("measure")} style={{height:52,paddingInline:24,borderRadius:26,background:C.teal,border:"none",cursor:"pointer",fontFamily:"Bebas Neue",fontSize:17,color:"#000",letterSpacing:2,boxShadow:`0 0 22px ${C.teal}55`}}>+ LOG MEASUREMENTS</button>}
        </div>
      </div>

      {!onboarded && <OnboardingScreen onComplete={g=>{setGoals(p=>({...p,...g}));setOnboarded(true);}}/>}
      {modal?.type==="meal"    && <AddMealDrawer slotName={SLOTS[modal.slot??0]} recentFoods={recentFoods} savedMeals={savedMeals} onAdd={f=>{setMeals(p=>[...p,{...f,id:uid(),slot:modal.slot??0}]);if(f._foodRef)addRecentFood(f._foodRef);setModal(null);}} onClose={()=>setModal(null)}/>}
      {modal?.type==="workout" && <WorkoutDrawer prefill={modal.prefill} liftUnit={liftUnit} onAdd={f=>{setWorkoutLogs(p=>[...p,{...f,id:uid()}]);setModal(null);}} onClose={()=>setModal(null)}/>}
      {modal==="weight"        && <WeightDrawer unit={unit} onAdd={f=>{setWeightLog(p=>[...p,{...f,id:uid(),weight:f.weightKg}]);setModal(null);}} onClose={()=>setModal(null)}/>}
      {modal==="goals"         && <GoalsDrawer goals={goals} onSave={g=>{setGoals(g);setModal(null);}} onClose={()=>setModal(null)}/>}
      {modal==="measure"       && <MeasureDrawer measureUnit={mu} onAdd={m=>{setMeasureLogs(p=>[...p,{...m,id:uid()}]);setModal(null);}} onClose={()=>setModal(null)}/>}
    </>
  );
}
