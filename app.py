from flask import Flask, render_template

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("live.html", cams=_demo_cameras())


@app.route("/live")
def live():
    return render_template("live.html", cams=_demo_cameras())


@app.route("/tracks")
def tracks():
    return render_template("tracks.html")


def _demo_cameras():
    return [
        {"name": "Cam 1", "url": "/static/img/cam_placeholder.png"},
        {"name": "Cam 2", "url": "/static/img/cam_placeholder.png"},
        {"name": "Cam 3", "url": "/static/img/cam_placeholder.png"},
    ]


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080, debug=True)
