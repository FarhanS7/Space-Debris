# 🚀 Antigravity: Space Debris Detection Dashboard

![Antigravity Banner](https://via.placeholder.com/1200x400/6366f1/ffffff?text=Antigravity+Space+Debris+Detection)

**Antigravity** is a cutting-edge Mission Operations Control Room application designed for the detection and tracking of orbital space debris. Utilizing state-of-the-art computer vision models (YOLOv8s) and robust object tracking algorithms (ByteTrack), this system processes astronomical images and observation feeds to provide real-time telemetry and visualization of space fragments.

---

## 🌟 Key Features

- **🔭 Image Detection**: Upload telescope snapshots to instantly localize debris fragments with bounding boxes and confidence scores.
- **📡 Video Tracking**: Ingest observation video feeds to trace movement trajectories, identify unique objects, and maintain active tracking locks across frames.
- **📊 Telemetry Analytics**: Comprehensive dashboard featuring model performance metrics, validation benchmarks (Precision, Recall, mAP), and hardware speed analysis.
- **✨ Modern UI/UX**: A clean, light-themed, responsive dashboard built with Next.js, featuring smooth animations and intuitive navigation.

---

## 🛠️ Technology Stack

### Backend (Inference Engine)
- **Framework**: FastAPI (Python)
- **Machine Learning**: YOLOv8s (ONNX format) for rapid inference
- **Tracking**: ByteTrack
- **Libraries**: OpenCV, NumPy, Pydantic

### Frontend (User Interface)
- **Framework**: Next.js 14+ (React)
- **Styling**: TailwindCSS, custom UI components
- **Charting**: Recharts
- **Icons**: Lucide React

---

## 🚀 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

- **Python 3.9+**
- **Node.js 18+**
- **npm** or **yarn**

### 1. Clone the Repository

```bash
git clone https://github.com/FarhanS7/Space-Debris.git
cd Space-Debris
```

### 2. Backend Setup

Navigate to the backend directory and set up the Python environment:

```bash
cd backend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
python -m uvicorn app.main:app --port 8000 --reload
```
*The backend API will be available at `http://localhost:8000`.*

### 3. Frontend Setup

Open a new terminal window, navigate to the frontend directory, and start the development server:

```bash
cd frontend

# Install dependencies
npm install

# Start the Next.js development server
npm run dev
```
*The frontend dashboard will be accessible at `http://localhost:3000`.*

---

## 🎯 Usage Instructions

1. **Dashboard (`/dashboard`)**: View high-level system status, inference engine health, and key performance metrics.
2. **Image Detection (`/detect`)**: Drag and drop a JPG/PNG image of space to see detected debris fragments highlighted with bounding boxes.
3. **Video Tracking (`/track`)**: Upload an MP4/AVI feed to analyze frame-by-frame object tracking and view trajectory paths on the radar map.
4. **Performance Metrics (`/metrics`)**: Review in-depth model validation statistics, including precision-recall graphs and benchmark pass/fail statuses.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/FarhanS7/Space-Debris/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

This project is licensed under the MIT License - see the LICENSE file for details.

---
*Built for the exploration and safety of the final frontier.* 🛰️
