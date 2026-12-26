package com.lifedashboard.config;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.ApiTestSupport;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class SpaConfigTest extends ApiTestSupport {

    @ParameterizedTest
    @ValueSource(strings = {"/index.html", "/habits", "/habits/manage", "/login"})
    void pageAddress_withoutSession_returnsTheAppShell(String path) throws Exception {
        mockMvc.perform(get(path)).andExpect(status().isOk()).andExpect(content().string(containsString("app shell")));
    }

    @Test
    void asset_isServed_andMissingAssetIs404() throws Exception {
        mockMvc.perform(get("/app.js")).andExpect(status().isOk());
        mockMvc.perform(get("/missing.js")).andExpect(status().isNotFound());
    }

    @Test
    void unknownApiPath_neverReturnsTheAppShell() throws Exception {
        mockMvc.perform(get("/api/v1/nothing")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/nothing").cookie(newSession())).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("resource.notFound"));
    }

    @Test
    void otherActuatorEndpoints_stayClosed() throws Exception {
        mockMvc.perform(get("/actuator/env")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/actuator/health")).andExpect(status().isOk());
    }
}
