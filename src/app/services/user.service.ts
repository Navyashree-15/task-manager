import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
providedIn: 'root'
})
export class UserService {

baseUrl="http://localhost:8020/api";

constructor(private http:HttpClient){}

login(data:any){

return this.http.post(this.baseUrl+"/auth/login",data)

}

getUsers(){

return this.http.get(this.baseUrl+"/users")

}

}