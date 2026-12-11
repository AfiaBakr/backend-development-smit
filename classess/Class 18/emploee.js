//Q6. Named and Default Exports Together
// Create employee.js.
// It should contain:
// const companyName = "Tech Solutions"; 
// const employeeName = "Hina"; function showEmployee() { // Write your code here }
// Tasks: Export showEmployee() as the default export. 
// Export companyName and employeeName as named exports. Import all three into main.js and display their values.


export const compName = "Tech Solutions";
export const empName = "Hina";

export default function Employee() {
    console.log("Company Name:", compName);
    console.log("Employee Name:", empName);
}

