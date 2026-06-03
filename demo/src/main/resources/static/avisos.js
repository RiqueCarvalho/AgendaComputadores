function adicionarAviso() {

    const texto = document.getElementById("textoInput").value;

    const imagemInput = document.getElementById("imagemInput");

    const arquivo = imagemInput.files[0];

    if (!texto || !arquivo) {

        alert("Preencha todos os campos!");

        return;
    }

    const reader = new FileReader();

    reader.onload = function (e) {

        const imagemBase64 = e.target.result;

        const aviso = {

            conteudo: texto,

            imagem: imagemBase64

        };

        let avisos = JSON.parse(localStorage.getItem("avisos")) || [];

        // adiciona o novo aviso
        avisos.push(aviso);

        // se passar de 3, remove o mais antigo
        if (avisos.length > 3) {

            avisos.shift();

        }

        localStorage.setItem("avisos", JSON.stringify(avisos));

        alert("Aviso adicionado com sucesso!");

        document.getElementById("textoInput").value = "";

        imagemInput.value = "";
    };

    reader.readAsDataURL(arquivo);
}
