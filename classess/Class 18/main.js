import { add, divide, sub,} from "./math.js";  // karlibraket m wo hi function ka name likna hy jo k import kren gy chahy ek ya ziada
// ager sirf ek chez bani hy to bagair karli braket k import kren gy ek ki nishani ye hy k us file likha ho ga "export default "
//import * as math (new name) from ./math.js (file name) ye us time p likhen gay jb hm ny bhot sary function bnaya ho export k sat
// phir us ko math.add kr k console.log kren gay
// console.log(math.add(30+40))
import { studentName, greatStudent,studentAge } from "./student.js";
// import with Alias
// import name as different name
import { studentName as teacherName , studentAge as teacherAge} from "./student.js";


console.log (add(30,56))
console.log (sub(56, 30))
console.log (divide(16, 8))

greatStudent()
console.log ("Student Name: ",studentName)
console.log ("Student Age: ",studentAge)
// import as teacherName and age
console.log ("Teacher Name: ",teacherName)
console.log ("Teacher Age: ",teacherAge)


import Employee,  { compName, empName } from "./emploee.js";

console.log(compName);
console.log(empName);

Employee();
