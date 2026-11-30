package com.example.demo.model;

public class Reserva {

    private int id;
    private String professor;
    private String data;
    private String horario;

    public Reserva() {
    }

    public Reserva(int id, String professor, String data, String horario) {
        this.id = id;
        this.professor = professor;
        this.data = data;
        this.horario = horario;
    }

    public int getId() {
        return id;
    }

    public String getProfessor() {
        return professor;
    }

    public String getData() {
        return data;
    }

    public String getHorario() {
        return horario;
    }

    public void setProfessor(String professor) {
        this.professor = professor;
    }

    public void setData(String data) {
        this.data = data;
    }

    public void setHorario(String horario) {
        this.horario = horario;
    }
}