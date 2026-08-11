package com.example.demo.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;



@Entity
@Table(name="jwt_tokens")
public class JWTToken {
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
int token_id;
	@Column
int user_id;
	@Column
String token;
	@Column
LocalDateTime created_at;
	@Column
LocalDateTime expires_at;
public JWTToken() {
	super();
}
public JWTToken(int token_id, int user_id, String token, LocalDateTime created_at, LocalDateTime expires_at) {
	super();
	this.token_id = token_id;
	this.user_id = user_id;
	this.token = token;
	this.created_at = created_at;
	this.expires_at = expires_at;
}
public JWTToken(int user_id, String token, LocalDateTime created_at, LocalDateTime expires_at) {
	super();
	this.user_id = user_id;
	this.token = token;
	this.created_at = created_at;
	this.expires_at = expires_at;
}
public int getToken_id() {
	return token_id;
}
public void setToken_id(int token_id) {
	this.token_id = token_id;
}
public int getUser_id() {
	return user_id;
}
public void setUser_id(int user_id) {
	this.user_id = user_id;
}
public String getToken() {
	return token;
}
public void setToken(String token) {
	this.token = token;
}
public LocalDateTime getCreated_at() {
	return created_at;
}
public void setCreated_at(LocalDateTime created_at) {
	this.created_at = created_at;
}
public LocalDateTime getExpires_at() {
	return expires_at;
}
public void setExpires_at(LocalDateTime expires_at) {
	this.expires_at = expires_at;
}


}
