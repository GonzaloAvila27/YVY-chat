import Image from "next/image";

export default function YvyTechStackGrid() {
  const sections = [
    {
      title: "Captura e Ingesta",
      color: "bg-green-100",
      items: [
        { name: "Arduino / ESP32 / Raspberry Pi", logo: "/logos/arduino.png" },
        { name: "Node-RED", logo: "/logos/node-red.png" },
        { name: "Apache Kafka", logo: "/logos/kafka.png" }
      ]
    },
    {
      title: "Almacenamiento y Procesamiento",
      color: "bg-blue-100",
      items: [
        { name: "MinIO / HDFS", logo: "/logos/minio.png" },
        { name: "Delta Lake / Hive", logo: "/logos/deltalake.png" },
        { name: "Apache Spark / Airflow", logo: "/logos/spark.png" }
      ]
    },
    {
      title: "Modelado e Inteligencia Artificial",
      color: "bg-purple-100",
      items: [
        { name: "Python / scikit-learn / PyTorch", logo: "/logos/python.png" },
        { name: "MLflow / LlamaIndex / Ollama", logo: "/logos/mlflow.png" },
        { name: "Qdrant / FastAPI", logo: "/logos/fastapi.png" }
      ]
    },
    {
      title: "Visualización y BI",
      color: "bg-orange-100",
      items: [
        { name: "Streamlit / React / Next.js", logo: "/logos/streamlit.png" },
        { name: "Power BI / Grafana", logo: "/logos/powerbi.png" },
        { name: "QGIS / OpenWeather", logo: "/logos/qgis.png" }
      ]
    },
    {
      title: "Infraestructura y Seguridad",
      color: "bg-gray-100",
      items: [
        { name: "Docker / NGINX / Kubernetes", logo: "/logos/docker.png" },
        { name: "Keycloak / Vault", logo: "/logos/keycloak.png" },
        { name: "GitHub Actions / Jenkins", logo: "/logos/github.png" }
      ]
    }
  ];

  return (
    <div className="p-6 grid gap-6">
      {sections.map((sec) => (
        <div key={sec.title} className={`rounded-2xl shadow-md p-5 ${sec.color}`}>
          <h2 className="text-xl font-bold mb-3">{sec.title}</h2>
          <div className="grid grid-cols-3 gap-3">
            {sec.items.map((item) => (
              <div
                key={item.name}
                className="flex flex-col items-center justify-center rounded-xl p-3 bg-white shadow-sm hover:shadow-md transition"
              >
                <Image
                  src={item.logo}
                  alt={item.name}
                  width={60}
                  height={60}
                  className="object-contain mb-2"
                />
                <span className="text-sm text-center font-medium">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
