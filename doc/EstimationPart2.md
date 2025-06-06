# Project Estimation part 2



Goal of this document is to compare actual effort and size of the project, vs the estimates made in task1.

## Computation of size

To compute the lines of code use cloc    
To install cloc:  
           `npm install -g cloc`   
On Windows, also a perl interpreter needs to be installed. You find it here https://strawberryperl.com/  
To run cloc  
           `cloc <directory containing ts files> --include-lang=TypeScript`  
As a result of cloc collect the *code* value (rightmost column of the result table)  
        

Compute two separate values of size  
-LOC of production code     `cloc <Geocontrol\src> --include-lang=TypeScript`  
-LOC of test code      `cloc <GeoControl\test> --include-lang=TypeScript` 

-**LOC of production code: 2518** <br>
-**LOC of test code: 17303**


## Computation of effort 
From timesheet.md sum all effort spent, in **ALL** activities (task1, task2, task3) at the end of the project on June 7. Exclude task4

- Requirement Engineering: Total Effort: 45 hours
- Design: Total Effort: 6 hours
- Coding: Total Effort: 56 hours
- Unit Testing: Total Effort: 33 hours
- Integration: Total Effort: 54 hours
- Acceptance: Total Effort: 0 hours
- Containerization: Total Effort: 0 hours
- Management: Total Effort: 9 hours
- TOTAL: 203 hours

## Computation of productivity

productivity = ((LOC of production code)+ (LOC of test code)) / effort
- Production LOC: 2518
- Testing LOC: 17303
- Productivity: 19821 / 199 = 97,64 loc / hour
## Comparison

|                                        | Estimated (end of task 1) | Actual (june 7, end of task 3)|
| -------------------------------------------------------------------------------- | -------- |----|
| production code size | 2500  | 2518  |
| test code size |1000 | 17303 |
| total size  | 3500 | 19821 |
| effort | 242 | 199 |
| productivity  | 10 loc / hour | 97,64 loc / hour |


Report, as estimate of effort, the value obtained via activity decomposition technique.


