"""Errores del dominio de generación de actividades."""
from __future__ import annotations


class GeneratorError(Exception):
    """Base para errores de generación."""


class NoValidWords(GeneratorError):
    """No queda ninguna palabra válida tras la validación."""


class WordDoesNotFit(GeneratorError):
    """Una palabra no cabe en la cuadrícula con las opciones dadas."""
