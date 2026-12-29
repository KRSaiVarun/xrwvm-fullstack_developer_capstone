FROM python:3.9.18-slim-bookworm

WORKDIR /python-docker

COPY requirements.txt requirements.txt
RUN pip3 install -r requirements.txt
COPY . .
RUN ls
CMD ["python3", "-m", "flask", "--app", "app", "run", "--host=0.0.0.0", "--port=8080"]
