package com.example.demo.controller;

import com.example.demo.model.Reserva;
import com.example.demo.repository.ReservaRepository;

public class FormularioController {

    public static void main(String[] args) {

        ReservaRepository repository = new ReservaRepository();

        // DADOS DIGITADOS PELO USUÁRIO
        Reserva reserva = new Reserva(
                1,
                "Carlos Almeida",
                "22/09/2026",
                "10:00 - 11:40"
        );

        // SALVANDO
        repository.adicionarReserva(reserva);

        System.out.println("Reserva cadastrada!");
    }
}