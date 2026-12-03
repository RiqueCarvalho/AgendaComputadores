package com.example.demo;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class DemoApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void contextLoads() {
	}

	@Test
	void loginAndAgendamentosAndProfessoresWork() throws Exception {
		mockMvc.perform(post("/api/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"rg\":\"11.111.111-1\",\"senha\":\"admin123\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.status").value("sucesso"))
				.andExpect(jsonPath("$.cargo").value("ADMIN"));

		mockMvc.perform(get("/api/agendamentos"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$").isArray());

		mockMvc.perform(post("/api/agendamentos")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"nomeCompleto\":\"Teste Prof\",\"dataHora\":\"2026-11-28T10:00\",\"numeroAlunos\":25,\"finalidadeUso\":\"Aula\",\"equipamentos\":\"Notebook\",\"turma\":\"1º EM\"}"))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.nomeCompleto").value("Teste Prof"));

		mockMvc.perform(get("/api/professores"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$").isArray());

		mockMvc.perform(get("/controle-reservas"))
				.andExpect(status().isOk())
				.andExpect(forwardedUrl("/TelaControleReservas.html"));
	}
}
