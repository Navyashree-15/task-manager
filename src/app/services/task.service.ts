import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
providedIn: 'root'
})
export class TaskService {

baseUrl="http://localhost:8020/api";

constructor(private http:HttpClient){}

getTasks(){

return this.http.get(this.baseUrl+"/tasks")

}

deleteTask(id:number){

return this.http.delete(this.baseUrl+"/tasks/"+id)

}

}