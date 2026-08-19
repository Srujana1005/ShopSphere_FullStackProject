package com.example.demo.filter;

import java.io.IOException;
import java.util.Arrays;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import com.example.demo.entity.Role;
import com.example.demo.entity.Users;
import com.example.demo.repository.userRepository;
import com.example.demo.services.AuthService;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AuthenticationFilter implements Filter {

    private static final Logger logger =
            LoggerFactory.getLogger(AuthenticationFilter.class);

    private final AuthService authService;
    private final userRepository userRepository;

    private static final String ALLOWED_ORIGIN =
            "http://localhost:5174";

    private static final String[] UNAUTHENTICATED_PATHS = {
            "/api/users/register",
            "/api/auth/login"
    };

    public AuthenticationFilter(
            AuthService authService,
            userRepository userRepository) {

        System.out.println("Filter Started.");

        this.authService = authService;
        this.userRepository = userRepository;
    }

    @Override
    public void doFilter(
            ServletRequest request,
            ServletResponse response,
            FilterChain chain)
            throws IOException, ServletException {

        try {
            executeFilterLogic(request, response, chain);

        } catch (Exception e) {

            logger.error(
                    "Unexpected error in AuthenticationFilter",
                    e
            );

            sendErrorResponse(
                    (HttpServletResponse) response,
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Internal server error"
            );
        }
    }

    private void executeFilterLogic(
            ServletRequest request,
            ServletResponse response,
            FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest httpRequest =
                (HttpServletRequest) request;

        HttpServletResponse httpResponse =
                (HttpServletResponse) response;

        String requestURI =
                httpRequest.getRequestURI();

        logger.info("Request URI: {}", requestURI);

        // ------------------------------------------------
        // 1. CORS headers
        // ------------------------------------------------

        setCORSHeaders(httpResponse);

        // ------------------------------------------------
        // 2. OPTIONS request
        // ------------------------------------------------

        if (httpRequest.getMethod().equalsIgnoreCase("OPTIONS")) {

            httpResponse.setStatus(HttpServletResponse.SC_OK);
            return;
        }

        // ------------------------------------------------
        // 3. Allow login and registration
        // ------------------------------------------------

        if (Arrays.asList(UNAUTHENTICATED_PATHS)
                .contains(requestURI)) {

            chain.doFilter(request, response);
            return;
        }

        // ------------------------------------------------
        // 4. Do NOT authenticate /error
        // ------------------------------------------------

        if (requestURI.equals("/error")) {

            chain.doFilter(request, response);
            return;
        }

        // ------------------------------------------------
        // 5. Get JWT token from cookie
        // ------------------------------------------------

        String token =
                getAuthTokenFromCookies(httpRequest);

        if (token == null) {

            logger.warn("No authToken cookie found");

            sendErrorResponse(
                    httpResponse,
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Unauthorized: Missing token"
            );

            return;
        }

        System.out.println("TOKEN FOUND");

        // ------------------------------------------------
        // 6. Validate JWT token
        // ------------------------------------------------

        boolean validToken =
                authService.validateToken(token);

        if (!validToken) {

            logger.warn("Invalid JWT token");

            sendErrorResponse(
                    httpResponse,
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Unauthorized: Invalid token"
            );

            return;
        }

        System.out.println("TOKEN VALID");

        // ------------------------------------------------
        // 7. Extract username
        // ------------------------------------------------

        String username =
                authService.extractUsername(token);

        System.out.println("USERNAME: " + username);

        // ------------------------------------------------
        // 8. Find user
        // ------------------------------------------------

        Optional<Users> userOptional =
                userRepository.findByUsername(username);

        if (userOptional.isEmpty()) {

            sendErrorResponse(
                    httpResponse,
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Unauthorized: User not found"
            );

            return;
        }

        // ------------------------------------------------
        // 9. Get authenticated user
        // ------------------------------------------------

        Users authenticatedUser =
                userOptional.get();

        Role role =
                authenticatedUser.getRole();

        logger.info(
                "Authenticated User: {}, Role: {}",
                authenticatedUser.getUsername(),
                role
        );

        // ------------------------------------------------
        // 10. Admin authorization
        // ------------------------------------------------

        if (requestURI.startsWith("/admin/")
                && role != Role.ADMIN) {

            sendErrorResponse(
                    httpResponse,
                    HttpServletResponse.SC_FORBIDDEN,
                    "Forbidden: Admin access required"
            );

            return;
        }

        // ------------------------------------------------
        // 11. Customer authorization
        // ------------------------------------------------

        if (requestURI.startsWith("/api/")
                && role != Role.CUSTOMER) {

            sendErrorResponse(
                    httpResponse,
                    HttpServletResponse.SC_FORBIDDEN,
                    "Forbidden: Customer access required"
            );

            return;
        }

        // ------------------------------------------------
        // 12. Attach user to request
        // ------------------------------------------------

        httpRequest.setAttribute(
                "authenticatedUser",
                authenticatedUser
        );

        System.out.println(
                "========== AUTHENTICATION PASSED =========="
        );

        // ------------------------------------------------
        // 13. Continue to controller
        // ------------------------------------------------

        chain.doFilter(request, response);
    }

    // ------------------------------------------------
    // Get token from cookie
    // ------------------------------------------------

    private String getAuthTokenFromCookies(
            HttpServletRequest request) {

        Cookie[] cookies =
                request.getCookies();

        if (cookies != null) {

            return Arrays.stream(cookies)

                    .filter(cookie ->
                            "authToken"
                                    .equals(cookie.getName()))

                    .map(Cookie::getValue)

                    .findFirst()

                    .orElse(null);
        }

        return null;
    }

    // ------------------------------------------------
    // CORS
    // ------------------------------------------------

    private void setCORSHeaders(
            HttpServletResponse response) {

        response.setHeader(
                "Access-Control-Allow-Origin",
                ALLOWED_ORIGIN
        );

        response.setHeader(
                "Access-Control-Allow-Methods",
                "GET, POST, PUT, DELETE, OPTIONS"
        );

        response.setHeader(
                "Access-Control-Allow-Headers",
                "Content-Type, Authorization"
        );

        response.setHeader(
                "Access-Control-Allow-Credentials",
                "true"
        );
    }

    // ------------------------------------------------
    // Error response
    // ------------------------------------------------

    private void sendErrorResponse(
            HttpServletResponse response,
            int statusCode,
            String message)
            throws IOException {

        response.setStatus(statusCode);

        response.setContentType(
                "application/json"
        );

        response.getWriter().write(
                "{\"error\":\"" + message + "\"}"
        );
    }
}