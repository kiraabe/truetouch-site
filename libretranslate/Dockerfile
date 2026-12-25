# Private EN->AR translation service for the TrueTouch API. Models are downloaded at build time,
# so restarts never fetch them. Reachable only from the backend over Render's private network.
FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    XDG_DATA_HOME=/opt/argos-data

RUN pip install --no-cache-dir libretranslate==1.11.0 \
 && python -c "from libretranslate.init import check_and_install_models; check_and_install_models(force=True, load_only_lang_codes=['en', 'ar'])" \
 && rm -rf /root/.cache/pip

EXPOSE 5000

CMD ["libretranslate", "--host", "0.0.0.0", "--port", "5000", "--load-only", "en,ar", "--disable-web-ui"]
