package com.example.demo.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.demo.entity.Role;
import com.example.demo.entity.Users;
import com.example.demo.repository.userRepository;

@Service
public class userService {

    private userRepository userRepo;
    private final PasswordEncoder passEncoder;

    @Autowired
    public userService(userRepository userRepo, PasswordEncoder passEncoder) {
        super();
        this.userRepo = userRepo;
        this.passEncoder = passEncoder;
    }

    public Users registerUser(Users user) {

        if (userRepo.findByUsername(user.getUsername()).isPresent()) {
            throw new RuntimeException("Username is already taken");
        }

        if (userRepo.findByEmail(user.getEmail()).isPresent()) {
            throw new RuntimeException("Email is already registered");
        }

        user.setPassword(passEncoder.encode(user.getPassword()));

        // Every newly registered user is a CUSTOMER
        user.setRole(Role.CUSTOMER);

        return userRepo.save(user);
    }
}