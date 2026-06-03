package com.aegis.banking.controller;

import com.aegis.banking.dto.AuthResponse;
import com.aegis.banking.dto.LoginRequest;
import com.aegis.banking.service.AuthService;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AuthControllerTest {
    @Test
    void loginWrapsServiceResponse() {
        AuthService authService = mock(AuthService.class);
        AuthController controller = new AuthController(authService);
        LoginRequest request = new LoginRequest("customer@test.com", "password");
        AuthResponse auth = new AuthResponse("access", "refresh", "Bearer", 1L, "Customer", "customer@test.com", Set.of("CUSTOMER"));
        when(authService.login(request)).thenReturn(auth);

        var response = controller.login(request);

        assertThat(response.success()).isTrue();
        assertThat(response.data().accessToken()).isEqualTo("access");
    }
}
