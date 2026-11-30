package com.example.demo.controller;

import com.example.demo.model.Reserva;
import com.example.demo.repository.ReservaRepository;

import java.util.List;

public class ReservaController {

    public static void main(String[] args) {

        ReservaRepository repository = new ReservaRepository();

        List<Reserva> reservas = repository.listarReservas();

        System.out.println("===== CONTROLE DE RESERVAS =====");

        for (Reserva r : reservas) {

            System.out.println("ID: " + r.getId());
            System.out.println("Professor: " + r.getProfessor());
            System.out.println("Data: " + r.getData());
            System.out.println("Horário: " + r.getHorario());

            System.out.println("----------------------");
        }

        // EXEMPLO EDITAR
        repository.editarReserva(
                1,
                "Professor Editado",
                "25/09/2026",
                "13:00 - 15:00"
        );
    }
}
