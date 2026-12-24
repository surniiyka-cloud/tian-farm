// Approved character passports: outfit, face/accessory variation and group composition.
const shirt={top:'shirt',sleeve:'shirt',pockets:true,rolled:true};
const overall={top:'shirt',sleeve:'shirt',overall:true,cap:'olive',rolled:true,logo:true};
const jacket={top:'olive',sleeve:'olive',jacket:true,accent:'orange',logo:true,pockets:true};
const specialist={top:'cream',sleeve:'cream',jacket:true,shoulder:'olive',logo:true,tablet:true,female:true,accent:'orange'};
const lab={top:'white',sleeve:'white',lab:true,logo:true,tablet:true,glasses:true};
export const staffCityNames=['Фермер','Помощник в фартуке','Опытный фермер','Работник в комбинезоне','Фирменная рабочая форма','Работник ТИАН в комбинезоне','Специалист с планшетом','Специалист по уходу','Техник в сигнальном жилете','Старший фермер','Работник в зимней форме','Технолог в фирменной куртке','Специалист ТИАН','Лаборант','Команда фермы','Старший техник','Работник и руководитель','Фермер и лаборант','Команда ТИАН','Головная команда ТИАН'];
export const staffCityConfigs=[
 [shirt],
 [{...shirt,apron:true,cap:'gray',accent:'orange'}],
 [{...shirt,top:'plaidDark',sleeve:'plaidDark',beard:true,overall:true,open:true}],
 [{...overall,top:'olive',sleeve:'olive',cap:null,knee:true,logo:false}],
 [{...jacket,top:'gray',sleeve:'gray',shoulder:'olive',cap:'orange',reflect:true}],
 [{...overall,top:'plaidLight',sleeve:'plaidLight',cap:'orange'}],
 [{...jacket,reflect:true,tablet:true,badge:true,beard:true}],
 [specialist],
 [{...shirt,vest:true,cap:'gray',goggles:true,beard:true,reflect:true,knee:true,accent:'orange'}],
 [{...jacket,shoulder:'gray',cap:'olive',beard:true,grayHair:true,accent:'orange'}],
 [{...jacket,top:'gray',sleeve:'gray',shoulder:'orange',hat:'orange',hood:true,reflect:true,beard:true}],
 [{...jacket,top:'cream',sleeve:'gray',shoulder:'gray',cap:'olive',reflect:true}],
 [{...specialist,sleeve:'orange',shoulder:'orange',top:'cream'}],
 [{...lab,tablet:false,beard:true}],
 [{...jacket,top:'gray',sleeve:'gray',shoulder:'orange',cap:'gray',reflect:true},{...specialist}],
 [{...jacket,shoulder:'orange',hood:true,reflect:true,beard:true}],
 [{...shirt,vestDark:true,tablet:true,glasses:true,beard:true,logo:true},{...overall,cap:'olive'}],
 [{...jacket,shoulder:'orange',cap:'olive',reflect:true,hood:true,beard:true,grayHair:true},{...lab,female:true,glasses:false}],
 [{...specialist,top:'olive',sleeve:'olive',shoulder:'olive',tablet:false,greenCuffs:true},{...overall,cap:'olive',reflect:true}],
 [{...jacket,top:'cream',sleeve:'gray',shoulder:'cream',beard:true,glasses:true},{...overall,cap:'gray',accent:'orange',logo:true},{...lab,female:true,glasses:false}]
];
export const staffMembers=i=>staffCityConfigs[Math.max(0,Math.min(19,Math.floor(i)||0))];
